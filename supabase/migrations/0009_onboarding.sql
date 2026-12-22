-- Customer onboarding and the studio panel.
-- Run after 0008. Adds what a couple fills in during setup, private setup links, studio sign-in
-- by email, and the rules that stop a couple changing what only the studio may change.

-- ---------------------------------------------------------------- weddings
-- Weddings that already exist keep the design their guests have seen ('classic').
alter table weddings add column if not exists design text not null default 'classic' check (design in ('classic', 'theme'));
alter table weddings alter column design set default 'theme';

alter table weddings
  add column if not exists city          text,
  add column if not exists details       jsonb not null default '{}'::jsonb,
  add column if not exists contact_name  text,
  add column if not exists contact_phone text check (contact_phone ~ '^\+[0-9]{8,15}$'),
  add column if not exists contact_email text check (contact_email = lower(contact_email)),
  add column if not exists submitted_at  timestamptz,   -- the couple sent it for review
  add column if not exists approved_at   timestamptz;   -- the couple approved the preview

-- Bikram Sambat dates are only used by Nepali weddings.
alter table weddings alter column main_date_bs set default '';
alter table events   alter column date_bs      set default '';

-- What a couple may not change: anything about publishing, plan or address name; and once the
-- invitation is live, the names, date, theme and family details (they ask the studio instead).
-- The server's service role and the SQL editor have no auth.uid() and are not limited.
create or replace function guard_wedding() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  content_changed boolean :=
    (new.groom_name, new.bride_name, new.title, new.main_date, new.main_date_bs, new.theme, new.language, new.details)
    is distinct from
    (old.groom_name, old.bride_name, old.title, old.main_date, old.main_date_bs, old.theme, old.language, old.details);
begin
  if auth.uid() is not null and not is_studio() then
    if (new.id, new.slug, new.plan, new.status, new.is_published, new.live_until, new.currency, new.design,
        new.contact_name, new.contact_phone, new.contact_email, new.created_at)
       is distinct from
       (old.id, old.slug, old.plan, old.status, old.is_published, old.live_until, old.currency, old.design,
        old.contact_name, old.contact_phone, old.contact_email, old.created_at) then
      raise exception 'Only the studio can change this' using errcode = '42501';
    end if;
    if old.is_published and content_changed then
      raise exception 'This invitation is live: ask the studio to change it' using errcode = '42501';
    end if;
    if new.submitted_at is distinct from old.submitted_at then
      new.submitted_at := now();
    end if;
    if new.approved_at is distinct from old.approved_at then
      if old.status <> 'preview_sent' or old.is_published then
        raise exception 'The preview is not ready to approve yet' using errcode = '42501';
      end if;
      new.approved_at := now();
    end if;
  end if;
  -- the end date follows the wedding date until the studio sets its own
  if new.main_date is distinct from old.main_date and new.live_until is not distinct from old.live_until
     and old.live_until is not distinct from (old.main_date + interval '3 months')::date then
    new.live_until := (new.main_date + interval '3 months')::date;
  end if;
  -- an approval covers exactly what was approved: changing it afterwards needs a new one
  if content_changed and not old.is_published and new.approved_at is not distinct from old.approved_at then
    new.approved_at := null;
  end if;
  return new;
end $$;
revoke all on function guard_wedding() from public;
drop trigger if exists guard_wedding on weddings;
create trigger guard_wedding before update on weddings for each row execute function guard_wedding();

-- A guest can only be invited to a ceremony of the same wedding.
create or replace function guard_invitation() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from households h join events e on e.wedding_id = h.wedding_id
     where h.id = new.household_id and e.id = new.event_id
  ) then
    raise exception 'That ceremony belongs to another wedding' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function guard_invitation() from public;
drop trigger if exists guard_invitation on invitations;
create trigger guard_invitation before insert or update on invitations for each row execute function guard_invitation();

-- ---------------------------------------------------------------- studio sign-in
-- Add a row here (SQL editor) and that person becomes a studio admin on their first sign-in:
--   insert into studio_invites (email, name) values ('you@example.com', 'Your name');
create table if not exists studio_invites (
  email      text primary key check (email = lower(email)),
  name       text not null,
  created_at timestamptz not null default now()
);
alter table studio_invites enable row level security; -- no policies: only the functions below read it

create or replace function claim_member_invites() returns int
language plpgsql security definer set search_path = public as $$
declare
  v_email text;
  n int;
begin
  if auth.uid() is null then return 0; end if;
  select lower(email) into v_email from auth.users where id = auth.uid();
  if v_email is null then return 0; end if;
  insert into studio_admins (user_id, name)
    select auth.uid(), name from studio_invites where email = v_email
    on conflict (user_id) do nothing;
  delete from studio_invites where email = v_email;
  insert into members (wedding_id, user_id, name, role)
    select wedding_id, auth.uid(), name, role from member_invites where email = v_email
    on conflict (wedding_id, user_id) do nothing;
  get diagnostics n = row_count;
  delete from member_invites where email = v_email;
  return n;
end $$;
revoke execute on function claim_member_invites() from public, anon;
grant execute on function claim_member_invites() to authenticated;

create or replace function login_allowed(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from member_invites where email = lower(p_email))
      or exists (select 1 from studio_invites where email = lower(p_email))
      or exists (select 1 from auth.users u where lower(u.email) = lower(p_email)
                  and (exists (select 1 from members m where m.user_id = u.id)
                    or exists (select 1 from studio_admins s where s.user_id = u.id)));
$$;
revoke execute on function login_allowed(text) from public, anon, authenticated;
grant execute on function login_allowed(text) to service_role;

-- ---------------------------------------------------------------- setup links
-- The private link the studio sends a new couple on WhatsApp. Only a hash is stored.
create table if not exists setup_links (
  id           uuid primary key default gen_random_uuid(),
  wedding_id   uuid not null references weddings on delete cascade,
  email        text not null check (email = lower(email)),
  token_hash   text not null unique,
  expires_at   timestamptz not null default now() + interval '7 days',
  uses         int not null default 0,
  max_uses     int not null default 5,
  last_used_at timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists setup_links_wedding on setup_links (wedding_id);
alter table setup_links enable row level security;
create policy studio_all on setup_links for all using (is_studio()) with check (is_studio());

-- Spends one use and says whose link it is; nothing if it is unknown, expired, used up, or the
-- person is no longer on that wedding. Never signs anyone in as a studio admin.
create or replace function use_setup_link(p_hash text) returns table (wedding_id uuid, email text)
language sql security definer set search_path = public as $$
  update setup_links l set uses = l.uses + 1, last_used_at = now()
   where l.token_hash = p_hash and l.expires_at > now() and l.uses < l.max_uses
     and not exists (select 1 from studio_invites s where s.email = l.email)
     and not exists (select 1 from studio_admins s join auth.users u on u.id = s.user_id where lower(u.email) = l.email)
     and (exists (select 1 from member_invites i where i.wedding_id = l.wedding_id and i.email = l.email)
       or exists (select 1 from members m join auth.users u on u.id = m.user_id where m.wedding_id = l.wedding_id and lower(u.email) = l.email))
  returning l.wedding_id, l.email;
$$;
revoke all on function use_setup_link(text) from public, anon, authenticated;
grant execute on function use_setup_link(text) to service_role;

-- ---------------------------------------------------------------- change requests
alter table requests add column if not exists reply text;
create policy member_read   on requests for select using (is_member(wedding_id));
create policy member_insert on requests for insert
  with check (is_admin(wedding_id) and status = 'open' and done_at is null and reply is null and char_length(body) between 3 and 1000);

-- ---------------------------------------------------------------- table rights
-- Signed-in users need these before the row rules above apply (0008 only gave them to the server).
grant select on studio_admins to authenticated;
grant select, insert, update, delete on orders, requests, themes, reels, campaigns, setup_links to authenticated;
grant select, insert, update, delete on studio_invites, setup_links to service_role;
