-- Beveiligingstests op supabase/schema.sql. Stopt bij de eerste fout. Draaien: tests/db/run.sh
\set ON_ERROR_STOP on
\set QUIET on
create schema t;
grant usage on schema t to anon, authenticated;
create function t.ok(b boolean, wat text) returns void language plpgsql as $$ begin
  if b is not true then raise exception 'MISLUKT: %', wat; end if; raise notice 'ok  %', wat; end $$;
-- Voert SQL uit en verwacht een fout met deze code.
create function t.fout(q text, code text, wat text) returns void language plpgsql as $$ declare c text; begin
  begin execute q; exception when others then c := sqlstate; end;
  if c is distinct from code then raise exception 'MISLUKT: % (verwacht %, kreeg %)', wat, code, coalesce(c, 'geen fout'); end if; raise notice 'ok  %', wat; end $$;
create function t.net(ip text, xff text default null) returns void language sql as $$
  select set_config('request.headers', json_strip_nulls(json_build_object('cf-connecting-ip', ip, 'x-forwarded-for', xff))::text, false) $$;
grant execute on all functions in schema t to anon, authenticated;

-- ---------- startsituatie
insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'docent@test'), ('00000000-0000-0000-0000-00000000000b', 'vreemde@test');
insert into public.teachers (user_id) values ('00000000-0000-0000-0000-00000000000a');
insert into public.students (class_id, pseudonym, login_code, login_symbols)
  select id, 'TestVos', '501', 'kat-raket' from public.classes where code = 'H1A';
insert into public.students (class_id, pseudonym, login_code, login_symbols)
  select id, 'TestUil', '502', 'ster-bal' from public.classes where code = 'H1B';
insert into public.students (class_id, pseudonym) select id, 'TestAuto' from public.classes where code = 'H1A';
select t.ok((select login_code ~ '^\d{3}$' and login_symbols ~ '^[a-z]+-[a-z]+$' from public.students where pseudonym = 'TestAuto'), 'nieuwe leerling krijgt vanzelf code en plaatjes');

-- ---------- wat een buitenstaander kan
set role anon;
select t.fout('select * from public.' || x, '42501', 'anon leest geen ' || x) from unnest(array['teachers','classes','students','student_sessions','login_failures','daily_salt','platform_settings','audit_log','progress','exit_tickets','lesson_progress','poll_votes']) x;
select t.fout('update public.classroom_state set paused = true', '42501', 'anon kan geen pauze zetten');
select t.fout('insert into public.items values (''hack'',''skin'',''gewoon'')', '42501', 'anon kan geen items maken');
select t.fout('select public.' || x, '42501', 'anon mag niet ' || x) from unnest(array['is_teacher()','teacher_clear_waits()','teacher_security_status()','teacher_logout_students()','teacher_log(''login'')','_new_login_code()','_client_net()','_log(''x'')','_opruimen()','_award(gen_random_uuid(), 5)','_student_from_token(gen_random_uuid())']) x;
select t.ok((select count(*) = 1 from public.classroom_state), 'anon leest wel de klasstatus');

-- ---------- inloggen
select t.net('203.0.113.1');
select t.ok(public.student_login('501') ->> 'error' = 'onjuiste_code', 'code zonder plaatjes werkt niet');
select t.ok(public.student_login('501', 'raket-kat')::text = public.student_login('999', 'kat-raket')::text, 'fout plaatje en onbekende code geven hetzelfde antwoord');
select public.student_login('501', 'kat-raket') ->> 'token' as tok \gset
select t.ok(:'tok' is not null and length(:'tok') = 36, 'goede code en plaatjes geven een token');
select t.ok(public.student_me(:'tok') ->> 'pseudonym' = 'TestVos', 'token hoort bij de goede leerling');
select t.ok(public.student_my_data(:'tok') ->> 'schuilnaam' = 'TestVos', 'leerling ziet eigen gegevens');
select t.fout('select public.student_me(gen_random_uuid())', '28000', 'verzonnen token werkt niet');
reset role;
select t.ok(not exists (select 1 from public.student_sessions where token_hash like '%' || :'tok' || '%') and (select token_hash ~ '^[0-9a-f]{64}$' from public.student_sessions limit 1), 'alleen de hash van het token staat in de database');
select t.ok(not exists (select 1 from public.login_failures where ip_hash like '%203.0%'), 'netwerkadres staat niet leesbaar in de database');

-- ---------- raden afremmen
truncate public.login_failures;
set role anon;
select t.net('203.0.113.2', 'nep-' || i) from generate_series(1, 1) i;
do $$ begin for i in 1..45 loop perform set_config('request.headers', json_build_object('cf-connecting-ip', '203.0.113.2', 'x-forwarded-for', '10.0.0.' || i || ', 203.0.113.2')::text, false); perform public.student_login((100 + i)::text, 'kat-kat'); end loop; end $$;
select t.ok(public.student_login('502', 'ster-bal') ->> 'error' = 'even_wachten', 'x-forwarded-for vervalsen omzeilt de rem niet');
select t.net('203.0.113.3');
select t.ok(public.student_login('502', 'ster-bal') ->> 'token' is not null, 'een ander netwerk kan gewoon inloggen');
do $$ begin for i in 1..45 loop perform set_config('request.headers', json_build_object('cf-connecting-ip', '2001:db8:1:1::' || to_hex(i))::text, false); perform public.student_login((200 + i)::text, 'kat-kat'); end loop; end $$;
select t.net('2001:db8:1:1:ffff::1');
select t.ok(public.student_login('502', 'ster-bal') ->> 'error' = 'even_wachten', 'IPv6: wisselen binnen een /64 omzeilt de rem niet');
do $$ begin for i in 1..6 loop perform set_config('request.headers', json_build_object('cf-connecting-ip', '198.51.100.' || i)::text, false); perform public.student_login('501', 'kat-kat'); end loop; end $$;
select t.net('198.51.100.99');
select t.ok(public.student_login('501', 'kat-raket') ->> 'error' = 'even_wachten', 'na 6 foute plaatjes staat die code even stil');
select t.ok(public.student_login(null, null) ->> 'error' = 'onjuiste_code', 'lege code geeft nette fout');
reset role;
truncate public.login_failures;

-- ---------- beloningen
set role anon;
select t.net('203.0.113.4');
do $$ declare tok uuid := (public.student_login('501', 'kat-raket') ->> 'token')::uuid; r json; begin
  for i in 1..20 loop r := public.student_save_progress(tok, 'spel-' || i, 'starter', 5, 9, 9999, array['eerste-stap', 'Hack <b>']); end loop;
  perform t.ok((r ->> 'xp')::int = 1500, 'dagmaximum van 1500 XP');
  perform t.ok(r ->> 'badges' = '["eerste-stap"]', 'ongeldige badgenamen vallen weg');
  perform t.ok((public.student_lesson_step(tok, 'les-01', 1, array[0,1,2]) ->> 'xp')::int = 1500, 'dagmaximum geldt ook voor lessen');
  for i in 1..9 loop perform public.student_submit_exit_ticket(tok, 'les-0' || i, 5, 'x', '=HYPERLINK("x")'); end loop;
  perform t.ok((public.student_me(tok) ->> 'coins')::int = 1575, 'hooguit drie beloonde exit-tickets per dag');
  for i in 21..400 loop perform public.student_save_progress(tok, 'spel-' || i, 'starter', 1, 0, 0); end loop;
  perform t.fout(format('select public.student_save_progress(%L, ''spel-x'', ''starter'', 1, 0, 0)', tok), '22023', 'voortgang kan niet eindeloos groeien');
  perform t.fout(format('select public.student_save_progress(%L, ''<script>'', ''starter'', 1, 0, 0)', tok), '22023', 'rare spelnaam wordt geweigerd');
  perform t.fout(format('select public.student_update_avatar(%L, ''{"figuur":"draak"}'')', tok), 'P0001', 'niet-verdiend figuur wordt geweigerd');
  perform public.student_open_lootbox(tok);
  perform t.ok((public.student_me(tok) ->> 'coins')::int = 1475, 'lootbox kost 100 munten');
end $$;
reset role;

-- ---------- docentrechten
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","aal":"aal1"}', false);
select t.ok((select count(*) from public.students) = 0 and (select count(*) from public.audit_log) = 0, 'account zonder docentrol ziet niets');
select t.fout('insert into public.teachers (user_id) values (auth.uid())', '42501', 'niemand maakt zichzelf docent');
select t.fout('select public.teacher_reset_code(gen_random_uuid())', '42501', 'account zonder docentrol mag geen codes maken');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","aal":"aal1"}', false);
select t.ok((select count(*) from public.students) = 3, 'docent ziet leerlingen');
select t.fout('select * from public.student_sessions', '42501', 'ook een docent leest geen sessies');
select t.fout('delete from public.audit_log', '42501', 'het logboek is niet te wissen');
select t.fout('truncate public.students', '42501', 'tabel leegmaken kan niet via de site');
update public.students set status = 'blocked' where pseudonym = 'TestUil';
select t.ok((select json_array_length(public.teacher_add_students((select id from public.classes where code = 'A1A'), '[{"pseudonym":"Aa1"},{"pseudonym":"Bb2"}]'))) = 2, 'bulk toevoegen');
update public.classroom_state set paused = true where class_id is null;
insert into public.classroom_state (class_id, paused) select id, true from public.classes where code = 'H1A';
select t.ok((select count(*) from public.audit_log where detail in ('H1B: 1', 'A1A: 2')) = 2, 'logboek noemt klas en aantal, geen namen');
select t.ok((public.teacher_security_status() ->> 'sessies')::int = 3, 'beveiligingsoverzicht telt sessies');
select t.ok(public.teacher_logout_students() = 3, 'iedereen uitloggen');
update public.platform_settings set require_symbols = false;
reset role;
set role anon; select t.net('203.0.113.9');
select t.ok(public.login_config() ->> 'plaatjes' = 'false' and public.student_login('501') ->> 'token' is not null, 'plaatjes uit: alleen de code is genoeg');
select t.ok(public.student_login('502') ->> 'error' = 'geblokkeerd', 'geblokkeerde leerling komt er niet in');
reset role;

-- ---------- inloggen in twee stappen
insert into auth.mfa_factors (user_id, status) values ('00000000-0000-0000-0000-00000000000a', 'unverified');
set role authenticated;
select t.ok(public.is_teacher(), 'half ingestelde tweede stap sluit je niet buiten');
reset role; update auth.mfa_factors set status = 'verified'; set role authenticated;
select t.ok(not public.is_teacher() and (select count(*) from public.students) = 0, 'alleen een wachtwoord geeft geen toegang meer');
select t.ok((select count(*) from public.teachers) = 1, 'de site kan wel zien dat dit een docentaccount is');
select t.fout('select public.teacher_security_status()', '42501', 'docentfuncties vragen ook de tweede stap');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","aal":"aal2"}', false);
select t.ok(public.is_teacher() and (select count(*) from public.students) = 5, 'met de tweede stap wel');
reset role;

-- ---------- algemeen
select t.ok(not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity), 'elke tabel heeft Row Level Security');
select t.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef and p.proconfig is null), 'elke security definer-functie heeft een vast search_path');
create table public.later (x int); create function public.later_f() returns int language sql as 'select 1';
select t.ok(not has_table_privilege('anon', 'public.later', 'select') and not has_table_privilege('authenticated', 'public.later', 'select'), 'nieuwe tabellen beginnen dicht');
drop table public.later; drop function public.later_f();
