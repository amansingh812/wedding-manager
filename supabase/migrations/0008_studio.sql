-- PlanMyMarriage V1: many couples, one studio.
-- Adds each wedding's address name, plan, theme, language and status; studio admins
-- who can manage every wedding; and the studio's own tables (themes, orders, requests,
-- reels, campaigns). Guests still read only through the security-definer functions.

-- ---------------------------------------------------------------- weddings
do $$ begin
  create type wedding_plan as enum ('classic', 'painted', 'royal');
exception when duplicate_object then null; end $$;
do $$ begin
  create type wedding_status as enum ('lead', 'in_progress', 'preview_sent', 'paid', 'live', 'archived');
exception when duplicate_object then null; end $$;

alter table weddings
  add column if not exists slug         text,
  add column if not exists plan         wedding_plan not null default 'classic',
  add column if not exists theme        text not null default 'kohbar-mithila',
  add column if not exists language     text not null default 'en' check (language in ('en', 'hi', 'ne')),
  add column if not exists currency     text not null default 'INR' check (currency in ('INR', 'NPR')),
  add column if not exists status       wedding_status not null default 'in_progress',
  add column if not exists is_published boolean not null default false,
  add column if not exists live_until   date;

-- The existing family wedding keeps working at /i/nirajan-ashika.
update weddings set slug = 'nirajan-ashika', currency = 'NPR', status = 'live', is_published = true
  where slug is null and title ilike 'Nirajan%';
update weddings set slug = 'wedding-' || left(id::text, 8) where slug is null;

alter table weddings alter column slug set not null;
do $$ begin
  alter table weddings add constraint weddings_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 60);
exception when duplicate_object then null; end $$;
create unique index if not exists weddings_slug_key on weddings (slug);

-- Invitations stay live 3 months after the wedding unless the studio sets another date.
update weddings set live_until = main_date + interval '3 months' where live_until is null;

-- ---------------------------------------------------------------- studio admins
create table if not exists studio_admins (
  user_id    uuid primary key references auth.users on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);
alter table studio_admins enable row level security;

create or replace function is_studio() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from studio_admins where user_id = auth.uid());
$$;
revoke all on function is_studio() from public;
grant execute on function is_studio() to authenticated;

create policy studio_self_read on studio_admins for select using (user_id = auth.uid());

-- Studio admins can read and write every wedding's data.
create policy studio_all on weddings            for all using (is_studio()) with check (is_studio());
create policy studio_all on members             for all using (is_studio()) with check (is_studio());
create policy studio_all on member_invites      for all using (is_studio()) with check (is_studio());
create policy studio_all on events              for all using (is_studio()) with check (is_studio());
create policy studio_all on households          for all using (is_studio()) with check (is_studio());
create policy studio_all on invitations         for all using (is_studio()) with check (is_studio());
create policy studio_all on rsvps               for all using (is_studio()) with check (is_studio());
create policy studio_all on responses           for all using (is_studio()) with check (is_studio());
create policy studio_all on expenses            for all using (is_studio()) with check (is_studio());
create policy studio_all on checklist_items     for all using (is_studio()) with check (is_studio());
create policy studio_all on checklist_templates for all using (is_studio()) with check (is_studio());

-- ---------------------------------------------------------------- themes
create table if not exists themes (
  slug        text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null,
  region      text not null,
  tags        text[] not null default '{}',
  opening     text not null default 'doors' check (opening in ('doors', 'seal', 'curtain')),
  description text,
  is_active   boolean not null default false,
  sort_order  int not null default 0
);
alter table themes enable row level security;
create policy public_read on themes for select using (is_active or is_studio());
create policy studio_write on themes for all using (is_studio()) with check (is_studio());

insert into themes (slug, name, region, tags, opening, description, is_active, sort_order) values
  ('divine-love',     'Divine Love',           'Radha–Krishna · painted couple', '{hindu}',        'seal',    'The two of you as Radha and Krishna', false, 1),
  ('royal-garden',    'Royal Garden',          'Painted couple · palace garden', '{north}',        'curtain', 'Pastel florals, a palace and the two of you', false, 2),
  ('maharaja-seal',   'Maharaja Seal',         'Velvet envelope · wax seal',     '{north}',        'seal',    'Break the seal and gold temple art unfolds', false, 3),
  ('mandir-dwaar',    'Mandir Dwaar',          'South Indian temple',            '{south}',        'doors',   'Carved doors open onto a lamp-lit temple', false, 4),
  ('kohbar-mithila',  'Kohbar Mithila',        'Bihar and Madhesh · Madhubani',  '{nepal,north}',  'doors',   'Lotus, fish and bamboo in bright ink', true, 5),
  ('himalayan',       'Himalayan Shubh Vivah', 'Nepal · Newari temple',          '{nepal}',        'doors',   'Mountains, rhododendrons and a temple at dawn', false, 6)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- orders and requests
do $$ begin
  create type payment_method as enum ('upi', 'bank', 'cash', 'other');
exception when duplicate_object then null; end $$;

create table if not exists orders (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings on delete cascade,
  plan       wedding_plan not null,
  amount     numeric(12, 2) not null check (amount >= 0),
  currency   text not null check (currency in ('INR', 'NPR')),
  method     payment_method,
  reference  text,
  paid_at    timestamptz,
  refunded_at timestamptz,
  notes      text,
  created_at timestamptz not null default now()
);
create index if not exists orders_wedding on orders (wedding_id);
alter table orders enable row level security;
create policy studio_all on orders for all using (is_studio()) with check (is_studio());

create table if not exists requests (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings on delete cascade,
  body       text not null,
  status     text not null default 'open' check (status in ('open', 'done', 'declined')),
  created_at timestamptz not null default now(),
  done_at    timestamptz
);
create index if not exists requests_wedding on requests (wedding_id);
alter table requests enable row level security;
create policy studio_all on requests for all using (is_studio()) with check (is_studio());

-- ---------------------------------------------------------------- marketing
create table if not exists reels (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  platform    text not null check (platform in ('instagram', 'tiktok', 'facebook', 'youtube')),
  post_url    text not null check (post_url ~ '^https://'),
  video_path  text,
  poster_path text,
  posted_on   date not null default current_date,
  is_visible  boolean not null default true
);
alter table reels enable row level security;
create policy public_read on reels for select using (is_visible or is_studio());
create policy studio_write on reels for all using (is_studio()) with check (is_studio());

create table if not exists campaigns (
  slug      text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  language  text not null default 'en' check (language in ('en', 'hi', 'ne')),
  headline  text,
  is_active boolean not null default true
);
alter table campaigns enable row level security;
create policy public_read on campaigns for select using (is_active or is_studio());
create policy studio_write on campaigns for all using (is_studio()) with check (is_studio());
insert into campaigns (slug, language) values ('nepal', 'ne'), ('india', 'en'), ('save-the-date', 'en')
  on conflict (slug) do nothing;

-- Server code (service role) needs the same table rights as before.
grant select, insert, update, delete on studio_admins, themes, orders, requests, reels, campaigns to service_role;
