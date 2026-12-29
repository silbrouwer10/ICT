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
select t.fout('select * from public.' || x, '42501', 'anon leest geen ' || x) from unnest(array['teachers','classes','students','student_sessions','login_failures','daily_salt','platform_settings','audit_log','progress','exit_tickets','lesson_progress','poll_votes','student_now','duels']) x;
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

-- ---------- live lesoverzicht, duels, dagmissies en jaarovergang
truncate public.login_failures;
update public.students set status = 'active', award_xp = 0 where true;
update public.students set class_id = (select id from public.classes where code = 'H1A') where pseudonym = 'TestUil';
update public.classroom_state set paused = false where true;
create temp table z as select (public.student_login('501') ->> 'token')::uuid vos, (public.student_login('502') ->> 'token')::uuid uil, (select id from public.classes where code = 'H1A') h1a, (select id from public.classes where code = 'H1B') h1b;
grant select on z to anon, authenticated;
set role anon;
select t.ok(public.student_here(vos, 'les-01') ->> 'volgt' = 'false', 'zonder volgen wordt er niets bewaard') from z;
select t.fout('select public.teacher_live(gen_random_uuid())', '42501', 'leerling ziet geen lesoverzicht');
select t.fout('select public.teacher_move_students(array[]::uuid[], gen_random_uuid())', '42501', 'leerling kan niemand verplaatsen');
reset role;
select t.ok((select count(*) from public.student_now) = 0, 'plek van de leerling staat niet in de database');
set role authenticated;
select t.ok(public.teacher_follow(h1a, 999) <= now() + interval '120 minutes', 'volgen stopt na hooguit twee uur') from z;
reset role; set role anon;
select t.ok(public.student_here(vos, 'les-01', null, true) ->> 'hulp' = 'true', 'hand omhoog') from z;
select t.ok(public.student_here(vos, 'pakketpost', 'pro') ->> 'hulp' = 'true', 'hand blijft omhoog op een andere pagina') from z;
select t.fout(format('select public.student_here(%L, ''<b>'')', vos), '23514', 'rare plek wordt geweigerd') from z;
reset role; set role authenticated;
select t.ok((select count(*) from json_array_elements(public.teacher_live(h1a, 'les-01') -> 'leerlingen') l where l ->> 'plek' = 'pakketpost' and (l ->> 'hulp')::boolean) = 1, 'docent ziet waar de leerling is') from z;
select public.teacher_follow(h1a, 0) from z;
reset role;
select t.ok((select count(*) from public.student_now) = 0, 'volgen uit wist alles');

set role anon;
create temp table d as select public.student_duel_start(vos, 'alles') j from z;
select t.ok((select j ->> 'status' from d) = 'open', 'eerste speler wacht');
create temp table e as select public.student_duel_start(uil, 'bits') j from z;
select t.ok((select e.j ->> 'id' = d.j ->> 'id' and e.j ->> 'spel' = 'bits' and e.j -> 'tegen' ->> 'naam' = 'TestVos' from d, e), 'tweede speler krijgt dezelfde partij en ziet alleen de schuilnaam');
select t.ok(not exists (select 1 from json_object_keys((select j -> 'tegen' from e)) k where k not in ('naam', 'figuur', 'score', 'klaar')), 'tegenstander krijgt geen andere gegevens');
select t.ok((public.student_duel_state(vos, (j ->> 'id')::uuid, 9999, true) ->> 'mijn')::int = 0, 'score voor de start telt niet') from z, d;
reset role;
update public.duels set start_om = now() - interval '58 seconds';
set role anon;
select t.ok((public.student_duel_state(vos, (j ->> 'id')::uuid, 9999, true) ->> 'mijn')::int < 500, 'onmogelijke score wordt afgekapt') from z, d;
select t.ok(public.student_duel_state(uil, (j ->> 'id')::uuid, 40, true) ->> 'status' = 'klaar', 'duel is klaar als allebei klaar zijn') from z, d;
select t.ok(public.student_duel_state(uil, gen_random_uuid(), 40) ->> 'error' = 'duel_weg', 'niet in andermans duel kijken') from z;
reset role;
select t.ok((select award_xp from public.students where pseudonym = 'TestVos') = 20 and (select award_xp from public.students where pseudonym = 'TestUil') = 10, 'winnaar 20 XP, verliezer 10');

set role anon;
select t.ok(json_array_length(public.student_daily(uil) -> 'missies') = 3, 'drie dagmissies') from z;
do $$ declare tok uuid := (select uil from z); v int; begin
  perform public.student_save_progress(tok, x, 'pro', 5, 3, 0) from unnest(array['pakketpost','datatoren','ritme-robot','missie-x','duel-oefen']) x;
  perform public.student_save_progress(tok, 'pakketpost', 'eindeloos', 5, 1, 0);
  v := (public.student_daily(tok) ->> 'verdiend')::int; perform t.ok(v between 90 and 115, 'alle missies gehaald geeft 115 XP');
  perform t.ok((public.student_daily(tok) ->> 'verdiend')::int = 0, 'een missie levert maar een keer iets op'); end $$;
reset role;
update public.classroom_state set duels_open = false where true;
select t.ok(public.student_duel_start(uil, 'bits') ->> 'error' = 'duels_dicht', 'docent kan duels dichtzetten') from z;

insert into public.students (class_id, pseudonym, xp) select h1b, 'TestVos', 5 from z;
insert into public.exit_tickets (student_id, class_id, lesson_id, mood) select s.id, z.h1a, 'les-01', 3 from public.students s, z where s.pseudonym = 'TestUil' on conflict do nothing;
set role authenticated;
create temp table m as select public.teacher_move_students(array(select id from public.students where class_id = h1a and pseudonym in ('TestVos', 'TestUil')), h1b) j from z;
select t.ok((select json_array_length(j) from m) = 2 and (select j::text like '%TestVos2%' from m), 'doorzetten: dubbele schuilnaam krijgt een cijfer');
select t.ok((select xp >= 1500 and login_code <> '501' from public.students where pseudonym = 'TestVos2'), 'XP blijft, code is nieuw');
select t.ok((select count(*) from public.exit_tickets e join public.students s on s.id = e.student_id where s.pseudonym = 'TestUil') = 0, 'exit-tickets van vorig jaar zijn gewist');
select t.fout('select public.teacher_move_students(array[]::uuid[], gen_random_uuid())', '22023', 'onbekende klas wordt geweigerd');
reset role; set role anon;
select t.fout(format('select public.student_me(%L)', vos), '28000', 'na doorzetten opnieuw inloggen') from z;
reset role;

-- ---------- links van de docent
create temp table lt as select gen_random_uuid() a, gen_random_uuid() b;
grant select on lt to anon, authenticated;
insert into public.students (class_id, pseudonym) select h1a, 'LinkA' from z union all select h1b, 'LinkB' from z;
insert into public.student_sessions (token_hash, student_id) select public._token_hash(case s.pseudonym when 'LinkA' then lt.a else lt.b end), s.id from public.students s, lt where s.pseudonym in ('LinkA', 'LinkB');
set role authenticated;
insert into public.shared_links (class_id, url, titel) select h1a, 'https://kahoot.it/x', 'Kahoot' from z;
insert into public.shared_links (class_id, url, titel, tot) values (null, '#/module/pakketpost', 'Pakketpost', now() + interval '1 hour'), (null, 'https://oud.nl/', 'Oud', now() - interval '1 minute');
select t.fout('insert into public.shared_links (url, titel) values (''javascript:alert(1)'', ''x'')', '23514', 'alleen gewone webadressen');
reset role; set role anon;
select t.ok(json_array_length(public.student_links(a)) = 2, 'eigen klas en alle klassen, verlopen link niet') from lt;
select t.ok(json_array_length(public.student_links(b)) = 1 and public.student_links(b)::text not like '%kahoot%', 'andere klas ziet de link niet') from lt;
select t.ok((select links_at is not null from public.classroom_state where class_id is null), 'leerlingschermen krijgen een seintje');
select t.fout('select * from public.shared_links', '42501', 'zonder inloggen geen links');
select t.fout('select public.student_links(gen_random_uuid())', '28000', 'links vragen om een geldige sessie');
reset role;

-- ---------- feedback (supabase/feedback.sql; run.sh draait schema.sql er daarna nog eens overheen)
select code as fcode, plaat as fplaat from (select login_code code, login_symbols plaat from public.students where pseudonym = 'TestVos2') x \gset
truncate public.login_failures;
set role anon;
select set_config('request.jwt.claims', '', false);
select t.net('203.0.113.50');
select public.student_login(:'fcode', :'fplaat') ->> 'token' as ftok \gset
select t.fout('select * from public.feedback', '42501', 'anon leest geen feedback');
select t.fout('insert into public.feedback (bron, soort, tekst, pagina) values (''docent'', ''idee'', ''hoi'', ''start'')', '42501', 'anon schrijft niet direct in feedback');
select t.fout('select public._feedback_rechten()', '42501', 'anon mag geen rechten zetten');
select t.ok(public.send_feedback(:'ftok', 'kapot', 'Mail mij op vos@school.nl of 06-12345678 of +31 6 1234 5678. Score 100 200 300 op 01-02-2026', 'module/datatoren', 'laptop') ->> 'ok' = 'true', 'leerling stuurt feedback');
select t.ok(public.student_my_feedback(:'ftok') -> 0 ->> 'tekst' = 'Mail mij op [e-mail weggehaald] of [nummer weggehaald] of [nummer weggehaald]. Score 100 200 300 op 01-02-2026', 'e-mail en telefoon weg, gewone getallen blijven');
select t.ok(public.send_feedback(:'ftok', 'idee', ' x ', 'start') ->> 'error' = 'te_kort', 'te korte feedback wordt geweigerd');
select t.fout(format('select public.send_feedback(%L, ''hack'', ''hallo'', ''start'')', :'ftok'), '23514', 'onbekende soort wordt geweigerd');
select t.fout('select public.send_feedback(gen_random_uuid(), ''idee'', ''hallo'', ''start'')', '28000', 'verzonnen token stuurt niets');
select t.fout('select public.student_my_feedback(null)', '28000', 'zonder token geen feedback te lezen');
do $$ begin for i in 1..35 loop perform public.send_feedback(null, 'idee', 'bezoeker ' || i, '<script>'); end loop; end $$;
select t.ok(public.send_feedback(null, 'idee', 'nog een', 'login') ->> 'error' = 'te_veel', 'rem op feedback zonder inlog');
select t.ok(count(*) filter (where x ->> 'ok' = 'true') = 9, 'een leerling stuurt hooguit 10 per dag') from (select public.send_feedback(:'ftok', 'idee', 'nummer ' || i, 'start') x from generate_series(1, 12) i) y;
reset role;
select t.ok(count(*) = 30 and bool_and(student_id is null and pagina = 'onbekend'), 'zonder inlog geen afzender, vreemde pagina wordt onbekend') from public.feedback where bron = 'bezoeker';
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated","aal":"aal1"}', false);
select t.ok((select count(*) from public.feedback) = 0, 'een account dat geen docent is ziet geen feedback');
reset role; delete from auth.mfa_factors; set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","aal":"aal1"}', false);
select t.ok((select count(*) from public.feedback) = 40, 'docent ziet alle feedback');
select t.ok(public.send_feedback(null, 'idee', 'notitie', 'beheer') ->> 'ok' = 'true', 'docent stuurt zelf feedback');
select t.ok(exists (select 1 from public.feedback where bron = 'docent'), 'en die staat op naam van docent');
update public.feedback set klaar = true where bron = 'docent';
select t.ok((select klaar from public.feedback where bron = 'docent'), 'docent vinkt af');
select t.fout('update public.feedback set tekst = ''anders''', '42501', 'docent kan de tekst niet veranderen');
delete from public.feedback where bron = 'docent';
select t.ok(not exists (select 1 from public.feedback where bron = 'docent'), 'docent verwijdert feedback');
reset role; select set_config('request.jwt.claims', '', false);
update public.feedback set created_at = now() - interval '13 months' where bron = 'bezoeker';
select public.send_feedback(null, 'leuk', 'mooie site', 'login');
select t.ok((select count(*) from public.feedback where bron = 'bezoeker') = 1, 'na een jaar is feedback gewist');
begin; delete from public.students where pseudonym = 'TestVos2';
select t.ok(not exists (select 1 from public.feedback where bron = 'leerling'), 'leerling weg is feedback weg'); rollback;

-- ---------- algemeen
select t.ok(not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity), 'elke tabel heeft Row Level Security');
select t.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef and p.proconfig is null), 'elke security definer-functie heeft een vast search_path');
create table public.later (x int); create function public.later_f() returns int language sql as 'select 1';
select t.ok(not has_table_privilege('anon', 'public.later', 'select') and not has_table_privilege('authenticated', 'public.later', 'select'), 'nieuwe tabellen beginnen dicht');
drop table public.later; drop function public.later_f();
