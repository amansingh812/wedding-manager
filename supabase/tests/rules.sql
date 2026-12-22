-- Permission tests: two couples and one studio admin. Any failure stops the script.
-- Run with scripts/test-db.sh
create schema t; grant usage on schema t to authenticated, service_role, anon;
create function t.ok(cond boolean, what text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAILED: %', what; end if; raise notice 'ok   %', what; end $$;
/** Runs sql; passes if it raises, or changes no rows. */
create function t.denied(q text, what text) returns void language plpgsql as $$
declare n int := 0; blocked boolean := false;
begin
  begin execute q; get diagnostics n = row_count; exception when insufficient_privilege or check_violation then blocked := true; end;
  if not blocked and n > 0 then raise exception 'FAILED (was allowed): %', what; end if;
  raise notice 'ok   % (blocked)', what;
end $$;
create function t.act(u uuid) returns void language sql as $$ select set_config('request.jwt.claim.sub', coalesce(u::text, ''), false); $$;
grant execute on all functions in schema t to authenticated, service_role, anon;

insert into auth.users (id, email) values
 ('a0000000-0000-4000-8000-000000000001','studio@test.dev'),
 ('a0000000-0000-4000-8000-000000000002','rohan@test.dev'),
 ('a0000000-0000-4000-8000-000000000003','priya@test.dev'),
 ('a0000000-0000-4000-8000-000000000004','aunty@test.dev'),
 ('a0000000-0000-4000-8000-000000000005','stranger@test.dev');
insert into weddings (id, slug, groom_name, bride_name, title, main_date, theme, live_until) values
 ('b0000000-0000-4000-8000-000000000001','rohan-meera','Rohan','Meera','Rohan & Meera','2027-02-10','coastal-vows','2027-05-10'),
 ('b0000000-0000-4000-8000-000000000002','arjun-priya','Arjun','Priya','Arjun & Priya','2027-03-10','palki','2027-06-10');
insert into studio_invites values ('studio@test.dev','Studio');
insert into member_invites (wedding_id,email,name,role) values
 ('b0000000-0000-4000-8000-000000000001','rohan@test.dev','Rohan','admin'),
 ('b0000000-0000-4000-8000-000000000001','aunty@test.dev','Aunty','family'),
 ('b0000000-0000-4000-8000-000000000002','priya@test.dev','Priya','admin');
insert into events (id,wedding_id,name,event_date) values
 ('c0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001','Wedding','2027-02-10'),
 ('c0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000002','Wedding','2027-03-10');
insert into households (id,wedding_id,display_name,side,slug) values
 ('d0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001','Sharma','groom','sharma-aaaaaa'),
 ('d0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000002','Verma','bride','verma-bbbbbb');
insert into setup_links (wedding_id,email,token_hash,max_uses) values
 ('b0000000-0000-4000-8000-000000000001','rohan@test.dev','h1',2),
 ('b0000000-0000-4000-8000-000000000001','studio@test.dev','h-studio',5),
 ('b0000000-0000-4000-8000-000000000001','stranger@test.dev','h-stranger',5);
insert into setup_links (wedding_id,email,token_hash,expires_at) values ('b0000000-0000-4000-8000-000000000001','rohan@test.dev','h-old',now()-interval '1 day');

set role service_role;
select t.ok(login_allowed('Studio@test.dev'),'studio email may sign in');
select t.ok(login_allowed('rohan@test.dev'),'invited couple may sign in');
select t.ok(not login_allowed('stranger@test.dev'),'stranger may not sign in');
select t.ok((select count(*)=1 from use_setup_link('h1')),'setup link works');
select t.ok((select count(*)=1 from use_setup_link('h1')),'setup link works again');
select t.ok((select count(*)=0 from use_setup_link('h1')),'setup link stops after its uses');
select t.ok((select count(*)=0 from use_setup_link('h-old')),'expired setup link refused');
select t.ok((select count(*)=0 from use_setup_link('h-studio')),'setup link can never sign in the studio');
select t.ok((select count(*)=0 from use_setup_link('h-stranger')),'setup link refused for someone not on the wedding');

set role authenticated;
select t.act('a0000000-0000-4000-8000-000000000001'); select claim_member_invites(); select t.ok(is_studio(),'studio claimed on first sign-in');
select t.act('a0000000-0000-4000-8000-000000000003'); select t.ok(claim_member_invites()=1,'Priya claimed her wedding');
select t.act('a0000000-0000-4000-8000-000000000004'); select t.ok(claim_member_invites()=1,'Aunty claimed');
select t.act('a0000000-0000-4000-8000-000000000005'); select claim_member_invites(); select t.ok(not is_studio(),'stranger is not studio');
select t.ok((select count(*)=0 from weddings),'stranger sees no weddings');
select t.act('a0000000-0000-4000-8000-000000000002'); select t.ok(claim_member_invites()=1,'Rohan claimed his wedding'); select t.ok(not is_studio(),'couple is not studio');

-- one couple never sees or touches the other
select t.ok((select count(*)=1 from weddings),'Rohan sees only his wedding');
select t.ok((select count(*)=1 from households),'Rohan sees only his guests');
select t.ok((select count(*)=1 from events),'Rohan sees only his ceremonies');
select t.ok((select count(*)=0 from members where wedding_id='b0000000-0000-4000-8000-000000000002'),'Rohan cannot see the other family');
select t.ok((select count(*)=0 from v_invite_funnel where wedding_id='b0000000-0000-4000-8000-000000000002'),'views do not leak');
select t.denied($$update households set display_name='x' where id='d0000000-0000-4000-8000-000000000002'$$,'edit the other couple''s guest');
select t.denied($$insert into households (wedding_id,display_name,side,slug) values ('b0000000-0000-4000-8000-000000000002','x','groom','x-cccccc')$$,'add a guest to the other wedding');
select t.denied($$update households set wedding_id='b0000000-0000-4000-8000-000000000002' where id='d0000000-0000-4000-8000-000000000001'$$,'move a guest to the other wedding');
select t.denied($$insert into invitations (household_id,event_id) values ('d0000000-0000-4000-8000-000000000001','c0000000-0000-4000-8000-000000000002')$$,'invite a guest to the other wedding''s ceremony');
select t.denied($$insert into members (wedding_id,user_id,name,role) values ('b0000000-0000-4000-8000-000000000002',auth.uid(),'x','admin')$$,'join the other wedding');
select t.denied($$insert into studio_admins values (auth.uid(),'x')$$,'make himself studio');
select t.denied($$insert into studio_invites values ('rohan@test.dev','x')$$,'invite himself to the studio');

-- studio-only tables and fields
do $$ begin perform t.ok((select count(*)=0 from orders),'couple sees no orders'); perform t.ok((select count(*)=0 from setup_links),'couple sees no setup links'); end $$;
select t.denied($$insert into orders (wedding_id,plan,amount,currency) values ('b0000000-0000-4000-8000-000000000001','royal',0,'INR')$$,'record a payment');
select t.denied($$update weddings set is_published=true$$,'publish himself');
select t.denied($$update weddings set live_until='2099-01-01'$$,'extend the end date');
select t.denied($$update weddings set status='paid'$$,'mark himself paid');
select t.denied($$update weddings set plan='royal'$$,'upgrade the plan');
select t.denied($$update weddings set slug='other'$$,'change the address name');
select t.denied($$delete from weddings$$,'delete the wedding');
select t.denied($$insert into weddings (slug,groom_name,bride_name,title,main_date) values ('free-one','a','b','c','2027-01-01')$$,'create a wedding');
select t.denied($$update weddings set approved_at=now()$$,'approve before the preview is sent');

-- what the couple may do
update weddings set groom_name='Rohan K', city='Goa', theme='palki', details='{"signedBy":"Us"}'; select t.ok((select city='Goa' and theme='palki' from weddings),'couple edits during setup');
update weddings set main_date='2027-04-10'; select t.ok((select live_until='2027-07-10' from weddings),'end date follows the wedding date');
update weddings set submitted_at='2001-01-01'; select t.ok((select submitted_at > now()-interval '1 minute' from weddings),'sent for review, real time kept');
insert into requests (wedding_id,body) values ('b0000000-0000-4000-8000-000000000001','Please fix Papa''s name'); select t.ok((select count(*)=1 from requests),'couple asks for a change');
select t.denied($$insert into requests (wedding_id,body) values ('b0000000-0000-4000-8000-000000000002','hello')$$,'ask on the other wedding');
select t.denied($$update requests set status='done'$$,'close his own request');
insert into invitations (household_id,event_id) values ('d0000000-0000-4000-8000-000000000001','c0000000-0000-4000-8000-000000000001');

select t.act('a0000000-0000-4000-8000-000000000004');
select t.denied($$update weddings set city='x'$$,'family helper edits the wedding');
select t.denied($$insert into requests (wedding_id,body) values ('b0000000-0000-4000-8000-000000000001','hello')$$,'family helper asks for a change');

-- studio
select t.act('a0000000-0000-4000-8000-000000000001');
select t.ok((select count(*)=3 from weddings),'studio sees every wedding');
update weddings set status='preview_sent' where slug='rohan-meera';
insert into orders (wedding_id,plan,amount,currency) values ('b0000000-0000-4000-8000-000000000001','royal',100,'INR');
select t.ok((select count(*)=1 from orders),'studio records a payment');
update requests set status='done', reply='Done'; 
select t.act('a0000000-0000-4000-8000-000000000002');
select t.ok((select reply='Done' from requests),'couple sees the reply');
update weddings set approved_at=now(); select t.ok((select approved_at is not null from weddings),'couple approves the preview');
update weddings set bride_name='Mira'; select t.ok((select approved_at is null from weddings),'editing after approval cancels it');
update weddings set approved_at=now();
select t.act('a0000000-0000-4000-8000-000000000001');
update weddings set is_published=true, status='live' where slug='rohan-meera';
select t.act('a0000000-0000-4000-8000-000000000002');
select t.ok((select approved_at is not null from weddings),'approval kept on publishing');
select t.denied($$update weddings set groom_name='x'$$,'change names once live');
select t.denied($$update weddings set theme='sangam'$$,'change theme once live');
update weddings set city='Panaji', invite_message='Hello {link}'; select t.ok((select city='Panaji' from weddings),'city and message still editable once live');
update events set venue_name='Beach'; select t.ok((select venue_name='Beach' from events),'venues still editable once live');

set role anon; select t.act(null);
select t.denied('select * from weddings','anonymous visitor reads weddings');
select t.denied($$select use_setup_link('h1')$$,'anonymous visitor uses the link function directly');
reset role;
