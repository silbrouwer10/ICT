-- ICTassen — Supabase-schema (Modus B van de sync-adapter)
-- ---------------------------------------------------------------------------
-- Draai dit één keer in Supabase > SQL Editor. Het script is idempotent: je kunt het ook
-- opnieuw draaien op een bestaande database (bijv. na een update van de site). Bestaande klassen,
-- leerlingen en voortgang blijven staan.
--
-- Privacy-ontwerp (zie docs/privacy-docent.md):
--   * Er staan GEEN echte namen, e-mailadressen of IP-adressen van leerlingen in deze database.
--   * Leerlingen hebben geen Supabase-account. Ze loggen in met hun eigen 3-cijferige code via
--     student_login(). Die geeft een sessietoken terug (12 uur geldig). In de database
--     staat alleen een hash van dat token. Een code van 3 cijfers is te raden. Daarom horen er twee
--     geheime plaatjes bij (aan of uit te zetten, zie platform_settings) en wordt raden afgeremd per
--     netwerk en per code (zie login_failures).
--   * Beloningen hebben een dagmaximum. Een gemanipuleerde browser kan dus niet onbeperkt verdienen.
--   * Munten, lootboxes en vrijgespeelde items worden alleen op de server berekend. De kansen staan
--     open op de site. Er is geen echt geld en munten zijn niet te kopen of in te wisselen.
--   * Leerlingen kunnen GEEN tabel direct lezen of schrijven. Alles loopt via de student_*-functies
--     hieronder, die het token controleren en alleen de eigen rij aanraken.
--   * Docenten zijn gewone Supabase Auth-gebruikers die in public.teachers staan. Alleen zij komen
--     via Row Level Security bij de tabellen.
--     Heeft een docent inloggen in twee stappen aangezet, dan geeft een wachtwoord alleen geen toegang.
--   * Belangrijke docentacties komen in audit_log. Dat logboek is alleen te lezen, niet te wijzigen.
--   * classroom_state (pauze, geluidsslot) is voor iedereen leesbaar, zodat leerlingschermen live
--     kunnen meeluisteren. Er staat niets persoonlijks in.
-- ---------------------------------------------------------------------------

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------- tabellen

create table if not exists public.teachers (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  created_at   timestamptz not null default now()
);

create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[A-Z0-9+]{2,12}$'),   -- bijv. H1A, A1B+G1A
  name        text check (char_length(name) <= 60),
  school_year text check (school_year ~ '^\d{4}-\d{4}$'),                -- bijv. 2026-2027
  status      text not null default 'active' check (status in ('active', 'blocked', 'archived')),
  created_at  timestamptz not null default now()
);

create table if not exists public.students (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.classes (id) on delete cascade,
  pseudonym     text not null check (char_length(pseudonym) between 2 and 24),
  login_code    text check (login_code ~ '^\d{3}$'),
  status        text not null default 'active' check (status in ('active', 'blocked', 'archived')),
  avatar        jsonb not null default '{}'::jsonb check (pg_column_size(avatar) < 4096),
  xp            integer not null default 0 check (xp >= 0),
  badges        text[] not null default '{}',
  streak_days   smallint not null default 0,
  last_active   date,
  coins         integer not null default 0 check (coins >= 0),
  inventory     text[] not null default '{}',
  created_at    timestamptz not null default now(),
  unique (class_id, pseudonym)
);

-- Migratie vanaf de eerste versie (klas + schuilnaam + pin): kolommen bijwerken.
alter table public.students add column if not exists login_code text check (login_code ~ '^\d{3}$');
alter table public.students add column if not exists coins integer not null default 0 check (coins >= 0);
alter table public.students add column if not exists inventory text[] not null default '{}';
alter table public.students drop column if exists pin_hash;
alter table public.students drop column if exists failed_logins;
alter table public.students drop column if exists locked_until;
-- Twee geheime plaatjes bij de code, in volgorde, bijvoorbeeld 'kat-raket'. Zie public._new_symbols().
alter table public.students add column if not exists login_symbols text check (login_symbols ~ '^[a-z]{2,12}-[a-z]{2,12}$');
-- Dagteller voor beloningen, zie public._award().
alter table public.students add column if not exists award_day date;
alter table public.students add column if not exists award_xp integer not null default 0;
-- Elke code hoort bij precies één leerling die niet gearchiveerd is.
create unique index if not exists students_login_code_uniek on public.students (login_code) where status <> 'archived';

-- Mislukte inlogpogingen per netwerk en per geprobeerde code, om raden af te remmen. Het netwerkadres
-- wordt gehasht met een geheim dat elke dag wisselt en daarna weggegooid wordt. Zo is het niet terug te
-- rekenen. Rijen ouder dan een uur worden bij elke inlogpoging en bij het openen van beheer opgeruimd.
create table if not exists public.login_failures (
  ip_hash text not null,
  at      timestamptz not null default now()
);
alter table public.login_failures add column if not exists code text;
create index if not exists login_failures_idx on public.login_failures (ip_hash, at);
create index if not exists login_failures_code_idx on public.login_failures (code, at);
create table if not exists public.daily_salt (
  day  date primary key,
  salt text not null default encode(extensions.gen_random_bytes(32), 'hex')
);

-- Instellingen voor het hele platform (één rij).
create table if not exists public.platform_settings (
  id              boolean primary key default true check (id),
  require_symbols boolean not null default true,
  updated_at      timestamptz not null default now()
);
insert into public.platform_settings (id) values (true) on conflict do nothing;

-- Logboek van belangrijke docentacties. Geen schuilnamen, alleen klas en aantal. Wordt na een jaar gewist.
create table if not exists public.audit_log (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  user_id uuid,
  action  text not null check (char_length(action) <= 60),
  detail  text check (char_length(detail) <= 120)
);
create index if not exists audit_log_at_idx on public.audit_log (at desc);

-- Alle avatar-items. Wordt gevuld vanuit js/core/catalog.js (zie onderaan, 'startdata').
create table if not exists public.items (
  id           text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  slot         text not null check (slot in ('figuur', 'skin', 'extra', 'achtergrond')),
  rarity       text not null check (rarity in ('gewoon', 'zeldzaam', 'episch', 'legendarisch')),
  start        boolean not null default false,
  unlock_level integer,
  in_box       boolean not null default false
);

-- Alleen de hash van het sessietoken. Wie de tabel ooit in handen krijgt, kan er niet mee inloggen.
-- De eerste versie bewaarde het token zelf. Die tabel gaat weg: iedereen logt één keer opnieuw in.
do $$ begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'student_sessions' and column_name = 'token') then
    drop table public.student_sessions;
  end if;
end $$;
create table if not exists public.student_sessions (
  token_hash text primary key,
  student_id uuid not null references public.students (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '12 hours'
);
create index if not exists student_sessions_student_idx on public.student_sessions (student_id);
create or replace function public._token_hash(p_token uuid)
returns text
language sql immutable set search_path = ''
as $$ select encode(sha256(convert_to(p_token::text, 'UTF8')), 'hex') $$;

-- Eén rij met class_id NULL = stand voor alle klassen. Heeft een klas een eigen rij, dan geldt die helemaal.
-- Zet de docent iets voor "Alle klassen", dan past de site ook alle klasrijen aan.
create table if not exists public.classroom_state (
  id                bigint generated always as identity primary key,
  class_id          uuid unique references public.classes (id) on delete cascade,
  paused            boolean not null default false,
  pause_message     text check (char_length(pause_message) <= 140),
  sound_locked      boolean not null default true,
  home_mode_allowed boolean not null default false,
  active_lesson     text check (active_lesson ~ '^les-\d{2}$'),
  lesson_phase      text check (lesson_phase in ('start', 'kern', 'pauze', 'exit')),
  updated_at        timestamptz not null default now()
);
create unique index if not exists classroom_state_one_global on public.classroom_state ((class_id is null)) where class_id is null;
-- Speeltijd: tot dit moment is de arcade voor iedereen gratis open (de docent zet hem aan voor 5, 10 of 15 minuten).
alter table public.classroom_state add column if not exists arcade_until timestamptz;

create table if not exists public.progress (
  student_id   uuid not null references public.students (id) on delete cascade,
  module_id    text not null check (module_id ~ '^[a-z0-9-]{2,40}$'),
  level        text not null check (level in ('starter', 'pro', 'master', 'eindeloos')),
  best_score   integer not null default 0 check (best_score >= 0),
  stars        smallint not null default 0 check (stars between 0 and 3),
  attempts     integer not null default 0,
  completed_at timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (student_id, module_id, level)
);

create table if not exists public.exit_tickets (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  lesson_id  text not null check (lesson_id ~ '^les-\d{2}$'),
  mood       smallint not null check (mood between 1 and 5),
  learned    text check (char_length(learned) <= 200),
  needs      text check (char_length(needs) <= 200),
  created_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);
create index if not exists exit_tickets_class_lesson_idx on public.exit_tickets (class_id, lesson_id);

-- Waar is elke leerling in de les? Zo kan een leerling op elk apparaat verder waar hij was.
create table if not exists public.lesson_progress (
  student_id uuid not null references public.students (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  lesson_id  text not null check (lesson_id ~ '^les-\d{2}$'),
  step       smallint not null default 0 check (step between 0 and 29),
  done       smallint[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);
create index if not exists lesson_progress_class_idx on public.lesson_progress (class_id, lesson_id);

-- ---------------------------------------------------------------- docentcheck

-- Heeft deze docent een tweede stap (authenticator-app) ingesteld, dan telt alleen een sessie waarin die
-- stap ook echt gezet is (aal2). Een gestolen wachtwoord geeft dan geen toegang tot één enkele rij.
create or replace function public.is_teacher()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.teachers where user_id = (select auth.uid()))
     and (coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
          or not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified'))
$$;

-- ---------------------------------------------------------------- RLS

alter table public.teachers         enable row level security;
alter table public.classes          enable row level security;
alter table public.students         enable row level security;
alter table public.student_sessions enable row level security;
alter table public.classroom_state  enable row level security;
alter table public.progress         enable row level security;
alter table public.exit_tickets     enable row level security;
alter table public.login_failures   enable row level security;
alter table public.items            enable row level security;
alter table public.lesson_progress  enable row level security;
alter table public.daily_salt        enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_log         enable row level security;

drop policy if exists teachers_self on public.teachers;
create policy teachers_self on public.teachers for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists settings_read on public.platform_settings;
create policy settings_read on public.platform_settings for select to authenticated using ((select public.is_teacher()));
drop policy if exists settings_write on public.platform_settings;
create policy settings_write on public.platform_settings for update to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated using ((select public.is_teacher()));

drop policy if exists classes_teacher on public.classes;
create policy classes_teacher on public.classes for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

drop policy if exists students_teacher on public.students;
create policy students_teacher on public.students for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

-- student_sessions, login_failures en daily_salt: geen enkel beleid. Alleen de functies hieronder komen erbij.
drop policy if exists sessions_teacher on public.student_sessions;

drop policy if exists progress_teacher on public.progress;
create policy progress_teacher on public.progress for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

drop policy if exists tickets_teacher on public.exit_tickets;
create policy tickets_teacher on public.exit_tickets for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

drop policy if exists lessonprog_teacher on public.lesson_progress;
create policy lessonprog_teacher on public.lesson_progress for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

drop policy if exists items_read_all on public.items;
create policy items_read_all on public.items for select to anon, authenticated using (true);

drop policy if exists state_read_all on public.classroom_state;
create policy state_read_all on public.classroom_state for select to anon, authenticated using (true);
drop policy if exists state_teacher_write on public.classroom_state;
drop policy if exists state_teacher_insert on public.classroom_state;
create policy state_teacher_insert on public.classroom_state for insert to authenticated with check ((select public.is_teacher()));
drop policy if exists state_teacher_update on public.classroom_state;
create policy state_teacher_update on public.classroom_state for update to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));
drop policy if exists state_teacher_delete on public.classroom_state;
create policy state_teacher_delete on public.classroom_state for delete to authenticated using ((select public.is_teacher()));

-- Realtime: leerlingschermen luisteren naar wijzigingen in de pauze/geluidsstand.
do $$ begin
  alter publication supabase_realtime add table public.classroom_state;
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------- leerlingfuncties (anon)

-- Interne helper: geldig token -> leerling. Blokkering van leerling of klas werkt direct.
create or replace function public._student_from_token(p_token uuid)
returns public.students
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare s public.students;
begin
  select st.* into s
  from public.student_sessions ss
  join public.students st on st.id = ss.student_id
  join public.classes c on c.id = st.class_id
  where ss.token_hash = public._token_hash(p_token) and ss.expires_at > now()
    and st.status = 'active' and c.status = 'active';
  if not found then raise exception 'sessie_ongeldig' using errcode = '28000'; end if;
  return s;
end $$;
revoke all on function public._student_from_token(uuid) from public, anon, authenticated;

-- Actieve klascodes, voor de klaskeuze op het loginscherm.
create or replace function public.public_classes()
returns table (code text)
language sql stable security definer set search_path = public, pg_temp
as $$ select code from public.classes where status = 'active' order by code $$;

-- Oude functies uit de eerste versie (klas + schuilnaam + pin).
drop function if exists public.class_roster(text);
drop function if exists public.student_login(text, text, text);
drop function if exists public.teacher_reset_pin(uuid, text);
drop function if exists public.teacher_add_students(uuid, jsonb);

-- Level uit XP, gelijk aan js/core/xp.js: level n kost 25*(n-1)*(n+2) XP.
create or replace function public.level_for_xp(p_xp integer)
returns integer
language plpgsql immutable set search_path = public, pg_temp
as $$
declare n integer := 1;
begin
  while coalesce(p_xp, 0) >= 25 * n * (n + 3) loop n := n + 1; end loop;
  return n;
end $$;

-- Een vrije code van 3 cijfers (100-999), die geen andere niet-gearchiveerde leerling heeft.
create or replace function public._new_login_code()
returns text
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare c text; i integer := 0;
begin
  loop
    -- Cryptografisch toeval, zodat codes niet te voorspellen zijn uit eerdere codes.
    c := (100 + (('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint % 900))::text;
    exit when not exists (select 1 from public.students where login_code = c and status <> 'archived');
    i := i + 1;
    if i > 5000 then raise exception 'geen_codes_meer'; end if;
  end loop;
  return c;
end $$;
revoke all on function public._new_login_code() from public, anon, authenticated;

-- Twee plaatjes uit twaalf. Gelijk aan js/core/plaatjes.js.
create or replace function public._new_symbols()
returns text
language plpgsql volatile security definer set search_path = ''
as $$
declare w text[] := array['kat','raket','ster','ijsje','bal','gitaar','boom','maan','sleutel','kroon','vis','cactus']; b bytea := extensions.gen_random_bytes(8);
begin
  return w[1 + ('x' || encode(substr(b, 1, 4), 'hex'))::bit(32)::bigint % 12] || '-' || w[1 + ('x' || encode(substr(b, 5, 4), 'hex'))::bit(32)::bigint % 12];
end $$;
revoke all on function public._new_symbols() from public, anon, authenticated;

-- Bestaande leerlingen zonder code krijgen er één.
do $$ declare r record; begin
  for r in select id from public.students where login_code is null order by created_at loop
    update public.students set login_code = public._new_login_code() where id = r.id;
  end loop;
  for r in select id from public.students where login_symbols is null loop
    update public.students set login_symbols = public._new_symbols() where id = r.id;
  end loop;
end $$;

-- Wie uit het archief terugkomt, krijgt een nieuwe code als de oude intussen weer in gebruik is.
create or replace function public._students_code_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.login_code is null or (new.status <> 'archived' and exists (
       select 1 from public.students o where o.login_code = new.login_code and o.status <> 'archived' and o.id <> new.id)) then
    new.login_code := public._new_login_code();
  end if;
  new.login_symbols := coalesce(new.login_symbols, public._new_symbols());
  return new;
end $$;
drop trigger if exists students_code_guard on public.students;
create trigger students_code_guard before insert or update of status, login_code on public.students
for each row execute function public._students_code_guard();
revoke all on function public._students_code_guard() from public, anon, authenticated;

-- Van welk netwerk komt dit verzoek? cf-connecting-ip wordt door Cloudflare gezet en is niet te vervalsen.
-- De eerste waarde in x-forwarded-for is dat wel: die mag een bezoeker zelf meesturen. Daarom gebruiken we
-- als vangnet de laatste waarde. Bij IPv6 telt het hele /64-netwerk, want daarbinnen kun je vrij wisselen.
create or replace function public._client_net()
returns text
language plpgsql volatile security definer set search_path = ''
as $$
declare h json; ip text; adres inet; zout text;
begin
  h := nullif(current_setting('request.headers', true), '')::json;
  ip := trim(coalesce(h ->> 'cf-connecting-ip', (string_to_array(h ->> 'x-forwarded-for', ','))[array_upper(string_to_array(h ->> 'x-forwarded-for', ','), 1)], ''));
  begin
    adres := ip::inet;
    if family(adres) = 6 then ip := network(set_masklen(adres, 64))::text; end if;
  exception when others then ip := 'onbekend'; end;
  insert into public.daily_salt (day) values (current_date) on conflict do nothing;
  select salt into zout from public.daily_salt where day = current_date;
  return encode(sha256(convert_to(ip || ':' || zout, 'UTF8')), 'hex');
end $$;
revoke all on function public._client_net() from public, anon, authenticated;

-- Opruimen wat niet langer nodig is.
create or replace function public._opruimen()
returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  delete from public.login_failures where at < now() - interval '1 hour';
  delete from public.daily_salt where day < current_date;
  delete from public.student_sessions where expires_at < now();
  delete from public.audit_log where at < now() - interval '1 year';
  delete from public.duels where created_at < now() - interval '1 day';
  delete from public.student_now where gezien < now() - interval '2 hours';
end $$;
revoke all on function public._opruimen() from public, anon, authenticated;

-- Wat het inlogscherm moet weten voordat iemand is ingelogd.
create or replace function public.login_config()
returns json
language sql stable security definer set search_path = ''
as $$ select json_build_object('plaatjes', coalesce((select require_symbols from public.platform_settings), true)) $$;

-- Inloggen met code en plaatjes ('kat-raket'). Geeft {token, student} of {error: onjuiste_code |
-- geblokkeerd | klas_niet_actief | even_wachten}. Klopt de code maar niet het plaatje, dan is het antwoord
-- precies hetzelfde als bij een onbekende code. Zo valt niet te ontdekken welke codes bestaan.
-- Remmen: 40 fouten in 10 minuten per netwerk (een hele klas deelt er vaak één) en 6 fouten per code.
drop function if exists public.student_login(text);
create or replace function public.student_login(p_code text, p_symbols text default null)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; c public.classes; t uuid := gen_random_uuid(); h text; v_code text := left(trim(coalesce(p_code, '')), 8); plaatjes boolean; goed boolean;
begin
  perform public._opruimen();
  h := public._client_net();
  plaatjes := coalesce((select require_symbols from public.platform_settings), true);
  if (select count(*) from public.login_failures f where f.ip_hash = h and f.at > now() - interval '10 minutes') >= 40
     or (plaatjes and (select count(*) from public.login_failures f where f.code = v_code and f.at > now() - interval '10 minutes') >= 6) then
    return json_build_object('error', 'even_wachten');
  end if;

  select * into s from public.students where login_code = v_code and status <> 'archived';
  goed := found and v_code ~ '^\d{3}$' and (not plaatjes or s.login_symbols = p_symbols);
  if goed is not true then
    insert into public.login_failures (ip_hash, code) values (h, v_code);
    -- Geen raise: dan zou de teller worden teruggedraaid.
    return json_build_object('error', 'onjuiste_code');
  end if;
  if s.status <> 'active' then return json_build_object('error', 'geblokkeerd'); end if;
  select * into c from public.classes where id = s.class_id;
  if c.status <> 'active' then return json_build_object('error', 'klas_niet_actief'); end if;

  update public.students
     set streak_days = case when last_active = current_date - 1 then streak_days + 1
                            when last_active = current_date then streak_days else 1 end,
         last_active = current_date
   where id = s.id returning * into s;
  insert into public.student_sessions (token_hash, student_id) values (public._token_hash(t), s.id);
  -- Hooguit 5 apparaten tegelijk. De oudste sessie vervalt.
  delete from public.student_sessions where student_id = s.id and token_hash not in (
    select ss.token_hash from public.student_sessions ss where ss.student_id = s.id order by ss.created_at desc limit 5);

  return json_build_object('token', t, 'student', json_build_object(
    'id', s.id, 'pseudonym', s.pseudonym, 'class_id', c.id, 'class_code', c.code,
    'avatar', s.avatar, 'xp', s.xp, 'coins', s.coins, 'badges', s.badges, 'streak_days', s.streak_days));
end $$;

create or replace function public.student_me(p_token uuid)
returns json
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  return json_build_object(
    'id', s.id, 'pseudonym', s.pseudonym, 'class_id', s.class_id,
    'avatar', s.avatar, 'xp', s.xp, 'coins', s.coins, 'inventory', s.inventory,
    'badges', s.badges, 'streak_days', s.streak_days,
    'class_code', (select code from public.classes where id = s.class_id),
    'exit_count', (select count(*) from public.exit_tickets where student_id = s.id),
    'progress', coalesce((select json_agg(json_build_object('module_id', module_id, 'level', level,
                    'best_score', best_score, 'stars', stars, 'attempts', attempts, 'completed_at', completed_at))
                  from public.progress where student_id = s.id), '[]'::json),
    'lessons', coalesce((select json_agg(json_build_object('lesson_id', lesson_id, 'step', step, 'done', done))
                  from public.lesson_progress where student_id = s.id), '[]'::json));
end $$;

-- Beloning bijschrijven, met een dagmaximum van 1500 XP. Dat haalt een leerling met eerlijk spelen niet,
-- maar een script dat steeds opnieuw 'gewonnen' roept, loopt er meteen tegenaan. Munten volgen de XP.
create or replace function public._award(p_student uuid, p_xp integer)
returns public.students
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; al integer; gain integer;
begin
  select * into s from public.students where id = p_student for update;
  al := case when s.award_day = current_date then s.award_xp else 0 end;
  gain := least(greatest(coalesce(p_xp, 0), 0), greatest(1500 - al, 0));
  update public.students set xp = xp + gain, coins = coins + gain, award_day = current_date, award_xp = al + gain
   where id = p_student returning * into s;
  return s;
end $$;
revoke all on function public._award(uuid, integer) from public, anon, authenticated;

-- Badges samenvoegen: alleen geldige namen, en nooit meer dan 60.
create or replace function public._merge_badges(p_oud text[], p_nieuw text[])
returns text[]
language sql immutable set search_path = ''
as $$
  select coalesce(array_agg(b), '{}') from (
    select distinct b from unnest(p_oud || (coalesce(p_nieuw, '{}'))[1:20]) b where b ~ '^[a-z0-9-]{2,40}$' order by b limit 60) x
$$;

-- XP-winst per aanroep is begrensd, zodat een gemanipuleerde client niet onbeperkt XP kan geven.
create or replace function public.student_save_progress(
  p_token uuid, p_module text, p_level text, p_score integer, p_stars integer, p_xp_gain integer, p_badges text[] default '{}')
returns json
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; gain integer := least(greatest(coalesce(p_xp_gain, 0), 0), 250);
begin
  s := public._student_from_token(p_token);
  -- Zoveel spellen zijn er niet. Dit houdt de tabel klein als iemand onzin gaat insturen.
  if (select count(*) from public.progress where student_id = s.id) >= 400
     and not exists (select 1 from public.progress where student_id = s.id and module_id = p_module and level = p_level) then
    raise exception 'te_veel_rijen' using errcode = '22023';
  end if;
  insert into public.progress as p (student_id, module_id, level, best_score, stars, attempts, completed_at)
  values (s.id, p_module, p_level, greatest(p_score, 0), least(greatest(p_stars, 0), 3), 1,
          case when p_stars > 0 then now() end)
  on conflict (student_id, module_id, level) do update
     set best_score   = greatest(p.best_score, excluded.best_score),
         stars        = greatest(p.stars, excluded.stars),
         attempts     = p.attempts + 1,
         completed_at = coalesce(p.completed_at, excluded.completed_at),
         updated_at   = now();
  perform public._award(s.id, gain);
  update public.students set badges = public._merge_badges(badges, p_badges)
   where id = s.id returning * into s;
  return json_build_object('xp', s.xp, 'coins', s.coins, 'badges', s.badges);
end $$;

-- Badges toekennen die niet bij een module horen (bijv. avatar aangepast, exit-tickets).
create or replace function public.student_add_badges(p_token uuid, p_badges text[])
returns text[]
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  update public.students set badges = public._merge_badges(badges, p_badges)
   where id = s.id returning * into s;
  return s.badges;
end $$;

-- Alleen items die de leerling echt heeft (start, level of lootbox) mogen aan.
create or replace function public.student_update_avatar(p_token uuid, p_avatar jsonb)
returns void
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; k text; v text; it public.items;
begin
  s := public._student_from_token(p_token);
  if jsonb_typeof(p_avatar) <> 'object' then raise exception 'avatar_ongeldig'; end if;
  for k, v in select key, value #>> '{}' from jsonb_each(p_avatar) loop
    select * into it from public.items where id = v and slot = k;
    if not found then raise exception 'avatar_ongeldig'; end if;
    if not (it.start or (it.unlock_level is not null and public.level_for_xp(s.xp) >= it.unlock_level)
            or it.id = any (s.inventory)) then
      raise exception 'item_niet_vrij';
    end if;
  end loop;
  update public.students set avatar = p_avatar where id = s.id;
end $$;

-- Lootbox openen: kost 100 munten. Eerst een zeldzaamheid loten (60/27/10/3 procent), dan een item
-- van die zeldzaamheid dat je nog niet hebt. Heb je die allemaal, dan een ander item dat je nog mist.
-- Heb je echt alles, dan krijg je 50 munten terug.
create or replace function public.student_open_lootbox(p_token uuid)
returns json
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; r double precision := random() * 100; rar text; it public.items;
begin
  s := public._student_from_token(p_token);
  select * into s from public.students where id = s.id for update;   -- tegen dubbel klikken
  if s.coins < 100 then return json_build_object('error', 'te_weinig_munten', 'coins', s.coins); end if;
  rar := case when r < 60 then 'gewoon' when r < 87 then 'zeldzaam' when r < 97 then 'episch' else 'legendarisch' end;

  select * into it from public.items
   where in_box and rarity = rar and not (id = any (s.inventory)) order by random() limit 1;
  if not found then
    select * into it from public.items
     where in_box and not (id = any (s.inventory)) order by random() limit 1;
  end if;

  if not found then
    update public.students set coins = coins - 50 where id = s.id returning * into s;
    return json_build_object('duplicate', true, 'refund', 50, 'coins', s.coins, 'inventory', s.inventory);
  end if;

  update public.students set coins = coins - 100, inventory = array_append(inventory, it.id)
   where id = s.id returning * into s;
  return json_build_object('item', it.id, 'rarity', it.rarity, 'rolled', rar, 'coins', s.coins, 'inventory', s.inventory);
end $$;

create or replace function public.student_submit_exit_ticket(
  p_token uuid, p_lesson text, p_mood integer, p_learned text, p_needs text)
returns void
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; n integer;
begin
  s := public._student_from_token(p_token);
  insert into public.exit_tickets (student_id, class_id, lesson_id, mood, learned, needs)
  values (s.id, s.class_id, p_lesson, p_mood, left(p_learned, 200), left(p_needs, 200))
  on conflict (student_id, lesson_id) do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    -- Eerste keer voor deze les: 25 munten als bedankje. Hooguit drie keer per dag.
    if (select count(*) from public.exit_tickets where student_id = s.id and created_at >= current_date) <= 3 then
      update public.students set coins = coins + 25 where id = s.id;
    end if;
  else
    update public.exit_tickets
       set mood = p_mood, learned = left(p_learned, 200), needs = left(p_needs, 200), created_at = now()
     where student_id = s.id and lesson_id = p_lesson;
  end if;
end $$;

drop function if exists public.student_lesson_step(uuid, text, integer, integer[], boolean);
-- Lesstap opslaan. Elke stap die voor het eerst klaar is levert 10 XP (en dus 10 munten) op.
create or replace function public.student_lesson_step(
  p_token uuid, p_lesson text, p_step integer, p_done integer[])
returns json
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; old smallint[]; nieuw smallint[]; gain integer;
begin
  s := public._student_from_token(p_token);
  if p_lesson !~ '^les-\d{2}$' then raise exception 'onbekende_les' using errcode = '22023'; end if;
  select done into old from public.lesson_progress where student_id = s.id and lesson_id = p_lesson;
  nieuw := (select coalesce(array_agg(distinct d order by d), '{}') from unnest(coalesce(old, '{}') || coalesce(p_done, '{}')::smallint[]) d
            where d between 0 and 29);
  gain := 10 * (cardinality(nieuw) - cardinality(coalesce(old, '{}')));
  insert into public.lesson_progress as lp (student_id, class_id, lesson_id, step, done)
  values (s.id, s.class_id, p_lesson, least(greatest(coalesce(p_step, 0), 0), 29), nieuw)
  on conflict (student_id, lesson_id) do update
     set step = excluded.step, done = excluded.done, class_id = excluded.class_id, updated_at = now();
  if gain > 0 then s := public._award(s.id, gain); end if;
  return json_build_object('xp', s.xp, 'coins', s.coins, 'done', nieuw);
end $$;

-- Een rondje in de arcade. Kost 15 munten, behalve tijdens speeltijd van de docent (dan gratis).
-- De arcade geeft geen XP of munten terug: het is ontspanning, geen manier om te verdienen.
create or replace function public.student_arcade_round(p_token uuid)
returns json
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; vrij boolean;
begin
  s := public._student_from_token(p_token);
  select * into s from public.students where id = s.id for update;   -- tegen dubbel klikken
  -- Heeft de klas een eigen stand, dan telt die. Anders de stand voor alle klassen.
  select coalesce((select arcade_until > now() from public.classroom_state
                    where class_id is null or class_id = s.class_id
                    order by class_id nulls last limit 1), false) into vrij;
  if vrij then return json_build_object('free', true, 'coins', s.coins); end if;
  if s.coins < 15 then return json_build_object('error', 'te_weinig_munten', 'coins', s.coins); end if;
  update public.students set coins = coins - 15 where id = s.id returning * into s;
  return json_build_object('free', false, 'coins', s.coins);
end $$;

create or replace function public.student_logout(p_token uuid)
returns void
language sql volatile security definer set search_path = public, pg_temp
as $$ delete from public.student_sessions where token_hash = public._token_hash(p_token) $$;

-- Recht op inzage: alles wat er over deze leerling is opgeslagen, in één keer.
create or replace function public.student_my_data(p_token uuid)
returns json
language plpgsql stable security definer set search_path = ''
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  return json_build_object(
    'schuilnaam', s.pseudonym, 'klas', (select code from public.classes where id = s.class_id),
    'account_gemaakt', s.created_at, 'laatst_actief', s.last_active, 'dagen_op_rij', s.streak_days,
    'xp', s.xp, 'munten', s.coins, 'badges', s.badges, 'figuur', s.avatar, 'items', s.inventory,
    'spellen', coalesce((select json_agg(json_build_object('id', module_id, 'niveau', level, 'beste_score', best_score, 'sterren', stars, 'pogingen', attempts, 'laatst', updated_at) order by updated_at desc) from public.progress where student_id = s.id), '[]'::json),
    'lessen', coalesce((select json_agg(json_build_object('les', lesson_id, 'stappen_klaar', cardinality(done), 'laatst', updated_at) order by lesson_id) from public.lesson_progress where student_id = s.id), '[]'::json),
    'exit_tickets', coalesce((select json_agg(json_build_object('les', lesson_id, 'gevoel', mood, 'geleerd', learned, 'vraag', needs, 'ingeleverd', created_at) order by lesson_id) from public.exit_tickets where student_id = s.id), '[]'::json),
    'nu_in_de_les', (select json_build_object('plek', plek, 'niveau', niveau, 'hand_omhoog', hulp, 'gezien', gezien) from public.student_now where student_id = s.id),
    'duels_laatste_dag', (select count(*) from public.duels where a = s.id or b = s.id),
    'dagmissies_gehaald', case when s.daily_day = current_date then s.daily_done else '{}' end,
    'stemmen_op_open_stelling', (select count(*) from public.poll_votes where student_id = s.id),
    'ingelogde_apparaten', (select count(*) from public.student_sessions where student_id = s.id and expires_at > now()));
end $$;

-- ---------------------------------------------------------------- docentfuncties

-- Bulk toevoegen: p_rows = [{"pseudonym":"NeonVos"}, ...]. De database kiest voor iedereen een
-- vrije code en twee plaatjes. Geeft [{pseudonym, login_code, login_symbols}] terug van wie er echt bij is gekomen.
create or replace function public.teacher_add_students(p_class_id uuid, p_rows jsonb)
returns json
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare r jsonb; nm text; out jsonb := '[]'::jsonb; code text; plaatjes text;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  if jsonb_array_length(p_rows) > 200 then raise exception 'te_veel_rijen' using errcode = '22023'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    nm := trim(r->>'pseudonym');
    continue when nm is null or char_length(nm) not between 2 and 24;
    insert into public.students (class_id, pseudonym, login_code)
    values (p_class_id, nm, public._new_login_code())
    on conflict (class_id, pseudonym) do nothing
    returning login_code, login_symbols into code, plaatjes;
    if code is not null then
      out := out || jsonb_build_object('pseudonym', nm, 'login_code', code, 'login_symbols', plaatjes);
      code := null;
    end if;
  end loop;
  return out;
end $$;

-- Nieuwe code en plaatjes voor één leerling (bijv. als een kaartje kwijt is). Wie nog met de oude code
-- is ingelogd, wordt uitgelogd.
create or replace function public.teacher_reset_code(p_student_id uuid)
returns text
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare c text;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  update public.students set login_code = public._new_login_code(), login_symbols = public._new_symbols() where id = p_student_id returning login_code into c;
  delete from public.student_sessions where student_id = p_student_id;
  return c;
end $$;

-- Een hele klas (of iedereen) uitloggen, bijvoorbeeld als een laptop kwijt is.
create or replace function public.teacher_logout_students(p_class_id uuid default null)
returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare n integer;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  delete from public.student_sessions ss using public.students st
   where st.id = ss.student_id and (p_class_id is null or st.class_id = p_class_id);
  get diagnostics n = row_count;
  perform public._log('Leerlingen uitgelogd', coalesce((select code from public.classes where id = p_class_id), 'alle klassen'));
  return n;
end $$;

-- Wachttijd na te veel foute codes opheffen (een klas die staat te wachten, wil verder).
create or replace function public.teacher_clear_waits()
returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare n integer;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  delete from public.login_failures where true;
  get diagnostics n = row_count;
  return n;
end $$;

-- Overzicht voor het tabblad Beveiliging. Ruimt meteen verlopen gegevens op.
create or replace function public.teacher_security_status()
returns json
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  perform public._opruimen();
  return json_build_object(
    'require_symbols', (select require_symbols from public.platform_settings),
    'fouten_uur', (select count(*) from public.login_failures),
    'sessies', (select count(*) from public.student_sessions),
    'gearchiveerd', (select count(*) from public.classes where status = 'archived'));
end $$;

-- ---------------------------------------------------------------- logboek

create or replace function public._log(p_action text, p_detail text default null)
returns void
language sql volatile security definer set search_path = ''
as $$ insert into public.audit_log (user_id, action, detail) values (auth.uid(), left(p_action, 60), left(p_detail, 120)) $$;
revoke all on function public._log(text, text) from public, anon, authenticated;

-- De site meldt hier wat de database zelf niet kan zien. Alleen vaste teksten.
create or replace function public.teacher_log(p_event text)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
declare a text := case p_event when 'login' then 'Ingelogd in beheer' when 'export' then 'Gegevens geëxporteerd' when 'codes' then 'Codes gedownload of geprint'
  when 'mfa_aan' then 'Tweede stap aangezet' when 'mfa_uit' then 'Tweede stap uitgezet' end;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  if a is not null then perform public._log(a); end if;
end $$;

-- Per opdracht één regel, ook als er 30 leerlingen tegelijk veranderen.
create or replace function public._audit_students()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare r record;
begin
  if tg_op = 'INSERT' then
    for r in select c.code, count(*) n from nieuw join public.classes c on c.id = nieuw.class_id group by c.code loop
      perform public._log('Leerlingen toegevoegd', r.code || ': ' || r.n); end loop;
  elsif tg_op = 'DELETE' then
    for r in select c.code, count(*) n from oud join public.classes c on c.id = oud.class_id group by c.code loop
      perform public._log('Leerlingen verwijderd', r.code || ': ' || r.n); end loop;
  else
    for r in select c.code, n.status, count(*) n from nieuw n join oud o on o.id = n.id join public.classes c on c.id = n.class_id
              where n.status <> o.status group by c.code, n.status loop
      perform public._log('Leerlingen op ' || case r.status when 'active' then 'actief' when 'blocked' then 'geblokkeerd' else 'gearchiveerd' end, r.code || ': ' || r.n); end loop;
    for r in select c.code, count(*) n from nieuw n join oud o on o.id = n.id join public.classes c on c.id = n.class_id
              where n.login_code is distinct from o.login_code group by c.code loop
      perform public._log('Nieuwe inlogcode', r.code || ': ' || r.n); end loop;
  end if;
  return null;
end $$;
drop trigger if exists audit_students_ins on public.students;
create trigger audit_students_ins after insert on public.students referencing new table as nieuw for each statement execute function public._audit_students();
drop trigger if exists audit_students_upd on public.students;
create trigger audit_students_upd after update on public.students referencing old table as oud new table as nieuw for each statement execute function public._audit_students();
drop trigger if exists audit_students_del on public.students;
create trigger audit_students_del after delete on public.students referencing old table as oud for each statement execute function public._audit_students();

create or replace function public._audit_rest()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_table_name = 'platform_settings' then
    if new.require_symbols is distinct from old.require_symbols then
      perform public._log('Geheime plaatjes ' || case when new.require_symbols then 'aangezet' else 'uitgezet' end); end if;
  elsif tg_op = 'INSERT' then perform public._log('Klas toegevoegd', new.code);
  elsif tg_op = 'DELETE' then perform public._log('Klas verwijderd', old.code);
  elsif new.status <> old.status then
    perform public._log('Klas op ' || case new.status when 'active' then 'actief' when 'blocked' then 'geblokkeerd' else 'gearchiveerd' end, new.code);
  end if;
  return null;
end $$;
drop trigger if exists audit_classes on public.classes;
create trigger audit_classes after insert or update or delete on public.classes for each row execute function public._audit_rest();
drop trigger if exists audit_settings on public.platform_settings;
create trigger audit_settings after update on public.platform_settings for each row execute function public._audit_rest();

-- ---------------------------------------------------------------- samen met de klas
-- Live stelling: de docent zet een stelling klaar, leerlingen schuiven, op het bord zie je alleen stippen.
--   poll = { id, vraag, links, rechts }. Klasdoel: goal = { start, doel, tekst } in sterren van de hele klas.
-- Antwoorden worden gewist zodra de docent de stelling stopt of een nieuwe start.
alter table public.classroom_state add column if not exists poll jsonb check (poll is null or pg_column_size(poll) < 1500);
alter table public.classroom_state add column if not exists goal jsonb check (goal is null or pg_column_size(goal) < 600);

create table if not exists public.poll_votes (
  poll_id    uuid not null,
  student_id uuid not null references public.students (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  waarde     smallint not null check (waarde between 0 and 100),
  primary key (poll_id, student_id)
);
create index if not exists poll_votes_student on public.poll_votes (student_id);
create index if not exists poll_votes_class on public.poll_votes (class_id);
alter table public.poll_votes enable row level security;
revoke all on public.poll_votes from anon;
drop policy if exists votes_teacher on public.poll_votes;
create policy votes_teacher on public.poll_votes for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

create or replace function public.student_vote(p_token uuid, p_poll uuid, p_waarde integer)
returns json
language plpgsql volatile security definer set search_path = public, pg_temp
as $$
declare s public.students; nu jsonb;
begin
  s := public._student_from_token(p_token);
  select poll into nu from public.classroom_state where class_id is null or class_id = s.class_id order by class_id nulls last limit 1;
  if nu is null or nu->>'id' is distinct from p_poll::text then return json_build_object('error', 'stelling_dicht'); end if;
  insert into public.poll_votes (poll_id, student_id, class_id, waarde)
  values (p_poll, s.id, s.class_id, least(greatest(coalesce(p_waarde, 50), 0), 100))
  on conflict (poll_id, student_id) do update set waarde = excluded.waarde;
  return json_build_object('ok', true);
end $$;

-- Sterren van de hele klas samen. Een leerling ziet alleen het totaal, nooit wie wat heeft.
create or replace function public.student_class_stars(p_token uuid)
returns integer
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  return (select coalesce(sum(p.stars), 0) from public.progress p join public.students st on st.id = p.student_id where st.class_id = s.class_id and st.status = 'active');
end $$;

create or replace function public.teacher_class_stars(p_class_id uuid)
returns integer
language plpgsql stable security definer set search_path = public, pg_temp
as $$
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  return (select coalesce(sum(p.stars), 0) from public.progress p join public.students st on st.id = p.student_id where st.class_id = p_class_id and st.status = 'active');
end $$;

-- ---------------------------------------------------------------- live lesoverzicht
-- De docent zet "volgen" aan voor één klas en voor hooguit twee uur. Alleen dan bewaren we waar een leerling
-- nu is. Het is één rij per leerling die steeds wordt overschreven: er ontstaat dus geen geschiedenis.
-- Buiten die tijd (thuis bijvoorbeeld) slaat student_here() niets op. Leerlingen zien in beeld dat het aanstaat.
alter table public.classroom_state add column if not exists follow_until timestamptz;
alter table public.classroom_state add column if not exists duels_open boolean not null default true;

create table if not exists public.student_now (
  student_id uuid primary key references public.students (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  plek       text not null check (plek ~ '^[a-z0-9-]{2,40}$'),
  niveau     text check (niveau in ('starter', 'pro', 'master', 'eindeloos')),
  hulp       boolean not null default false,
  sinds      timestamptz not null default now(),
  gezien     timestamptz not null default now()
);
create index if not exists student_now_class on public.student_now (class_id);
alter table public.student_now enable row level security;

create or replace function public._volgt(p_class uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce((select follow_until > now() from public.classroom_state where class_id = p_class), false) $$;

-- Levensteken van een leerlingscherm. Slaat alleen iets op als de docent deze klas nu volgt.
create or replace function public.student_here(p_token uuid, p_plek text, p_niveau text default null, p_hulp boolean default null)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; r public.student_now;
begin
  s := public._student_from_token(p_token);
  if not public._volgt(s.class_id) then
    delete from public.student_now where student_id = s.id;
    return json_build_object('volgt', false);
  end if;
  insert into public.student_now as n (student_id, class_id, plek, niveau, hulp)
  values (s.id, s.class_id, p_plek, p_niveau, coalesce(p_hulp, false))
  on conflict (student_id) do update set class_id = excluded.class_id, gezien = now(),
    sinds = case when n.plek = excluded.plek and n.niveau is not distinct from excluded.niveau then n.sinds else now() end,
    plek = excluded.plek, niveau = excluded.niveau, hulp = coalesce(p_hulp, n.hulp)
  returning * into r;
  return json_build_object('volgt', true, 'hulp', r.hulp);
end $$;

-- Volgen aan (minuten) of uit (0). Uit wist meteen alles.
create or replace function public.teacher_follow(p_class_id uuid, p_minutes integer)
returns timestamptz
language plpgsql volatile security definer set search_path = ''
as $$
declare t timestamptz := case when p_minutes > 0 then now() + make_interval(mins => least(p_minutes, 120)) end;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  update public.classroom_state set follow_until = t, updated_at = now() where class_id = p_class_id;
  if not found then
    -- Eerste keer iets voor deze klas: begin met wat er nu voor alle klassen geldt.
    insert into public.classroom_state (class_id, follow_until, paused, pause_message, sound_locked, home_mode_allowed, active_lesson, lesson_phase, arcade_until, poll, duels_open)
    select p_class_id, t, paused, pause_message, sound_locked, home_mode_allowed, active_lesson, lesson_phase, arcade_until, poll, duels_open
      from public.classroom_state where class_id is null;
  end if;
  if t is null then delete from public.student_now where class_id = p_class_id; end if;
  return t;
end $$;

-- Alles voor het lesoverzicht in één keer.
create or replace function public.teacher_live(p_class_id uuid, p_lesson text default null)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  delete from public.student_now where not public._volgt(class_id);
  return json_build_object('nu', now(), 'tot', (select follow_until from public.classroom_state where class_id = p_class_id),
    'leerlingen', coalesce((select json_agg(json_build_object(
      'id', s.id, 'pseudonym', s.pseudonym, 'avatar', s.avatar, 'xp_vandaag', case when s.award_day = current_date then s.award_xp else 0 end,
      'plek', n.plek, 'niveau', n.niveau, 'hulp', coalesce(n.hulp, false), 'sinds', n.sinds, 'gezien', n.gezien,
      'stap', l.step, 'klaar', coalesce(cardinality(l.done), 0), 'les_om', l.updated_at,
      'ticket', exists (select 1 from public.exit_tickets e where e.student_id = s.id and e.lesson_id = p_lesson)) order by s.pseudonym)
      from public.students s
      left join public.student_now n on n.student_id = s.id
      left join public.lesson_progress l on l.student_id = s.id and l.lesson_id = p_lesson
     where s.class_id = p_class_id and s.status = 'active'), '[]'::json));
end $$;

create or replace function public.teacher_hand_down(p_student_id uuid)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  update public.student_now set hulp = false where student_id = p_student_id;
end $$;

-- ---------------------------------------------------------------- nieuw schooljaar
-- Leerlingen doorzetten naar een andere klas. XP, badges, spullen en spellen blijven. De docent kiest wat er
-- verder mee gaat. Bestaat de schuilnaam daar al, dan komt er een cijfer achter.
create or replace function public.teacher_move_students(p_ids uuid[], p_class_id uuid, p_nieuwe_codes boolean default true, p_wis_tickets boolean default true, p_wis_lessen boolean default false)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; naam text; i integer; uit jsonb := '[]'::jsonb; doel text;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  select code into doel from public.classes where id = p_class_id and status = 'active';
  if doel is null then raise exception 'klas_niet_actief' using errcode = '22023'; end if;
  if cardinality(p_ids) > 200 then raise exception 'te_veel_rijen' using errcode = '22023'; end if;
  for s in select * from public.students where id = any (p_ids) and class_id <> p_class_id order by pseudonym for update loop
    naam := s.pseudonym; i := 1;
    while exists (select 1 from public.students where class_id = p_class_id and pseudonym = naam) loop i := i + 1; naam := left(s.pseudonym, 21) || i; end loop;
    if p_wis_tickets then delete from public.exit_tickets where student_id = s.id; else update public.exit_tickets set class_id = p_class_id where student_id = s.id; end if;
    if p_wis_lessen then delete from public.lesson_progress where student_id = s.id; else update public.lesson_progress set class_id = p_class_id where student_id = s.id; end if;
    delete from public.poll_votes where student_id = s.id;
    delete from public.student_now where student_id = s.id;
    delete from public.student_sessions where student_id = s.id;
    update public.students set class_id = p_class_id, pseudonym = naam, status = 'active',
      login_code = case when p_nieuwe_codes then public._new_login_code() else login_code end,
      login_symbols = case when p_nieuwe_codes then public._new_symbols() else login_symbols end
     where id = s.id returning * into s;
    uit := uit || jsonb_build_object('pseudonym', s.pseudonym, 'login_code', s.login_code, 'login_symbols', s.login_symbols);
  end loop;
  perform public._log('Leerlingen doorgezet', doel || ': ' || jsonb_array_length(uit));
  return uit;
end $$;

-- ---------------------------------------------------------------- duels
-- Twee leerlingen uit dezelfde klas krijgen dezelfde reeks puzzels (zelfde seed) en zien elkaars score live.
-- Ze zien van elkaar alleen schuilnaam en figuur. Er is geen chat. Duels worden na een dag gewist.
create table if not exists public.duels (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes (id) on delete cascade,
  spel       text not null check (spel ~ '^[a-z]{2,20}$'),
  seed       integer not null default floor(random() * 2000000000)::integer,
  a          uuid not null references public.students (id) on delete cascade,
  b          uuid references public.students (id) on delete cascade,
  score_a    integer not null default 0,
  score_b    integer not null default 0,
  klaar_a    boolean not null default false,
  klaar_b    boolean not null default false,
  start_om   timestamptz,
  gezien_a   timestamptz not null default now(),
  status     text not null default 'open' check (status in ('open', 'bezig', 'klaar')),
  created_at timestamptz not null default now()
);
create index if not exists duels_open_idx on public.duels (class_id, status);
create index if not exists duels_a_idx on public.duels (a);
create index if not exists duels_b_idx on public.duels (b);
alter table public.duels enable row level security;

create or replace function public._duel_json(d public.duels, p_mij uuid)
returns json
language sql stable security definer set search_path = ''
as $$
  select json_build_object('id', d.id, 'spel', d.spel, 'seed', d.seed, 'status', d.status, 'nu', extract(epoch from now()) * 1000,
    'start', extract(epoch from d.start_om) * 1000, 'mijn', case when d.a = p_mij then d.score_a else d.score_b end,
    'tegen', (select json_build_object('naam', s.pseudonym, 'figuur', s.avatar, 'score', case when d.a = p_mij then d.score_b else d.score_a end,
                'klaar', case when d.a = p_mij then d.klaar_b else d.klaar_a end)
              from public.students s where s.id = case when d.a = p_mij then d.b else d.a end))
$$;

-- Zoek een tegenstander. Wacht er al iemand, dan begint het duel over vier seconden. Anders wacht jij.
create or replace function public.student_duel_start(p_token uuid, p_spel text)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; d public.duels;
begin
  s := public._student_from_token(p_token);
  if not coalesce((select duels_open from public.classroom_state where class_id is null or class_id = s.class_id order by class_id nulls last limit 1), true) then
    return json_build_object('error', 'duels_dicht'); end if;
  delete from public.duels where a = s.id and status = 'open';
  -- Verdwaalde duels van vandaag niet meetellen: hooguit 60 per dag.
  if (select count(*) from public.duels where (a = s.id or b = s.id) and created_at > now() - interval '1 day') >= 60 then
    return json_build_object('error', 'genoeg_voor_vandaag'); end if;
  select * into d from public.duels where class_id = s.class_id and status = 'open' and a <> s.id and gezien_a > now() - interval '6 seconds'
     and (p_spel = 'alles' or spel = 'alles' or spel = p_spel)
   order by created_at limit 1 for update skip locked;
  if found then
    update public.duels set b = s.id, status = 'bezig', start_om = now() + interval '4 seconds',
      spel = case when spel = 'alles' then p_spel else spel end where id = d.id returning * into d;
  else
    insert into public.duels (class_id, spel, a) values (s.class_id, p_spel, s.id) returning * into d;
  end if;
  return public._duel_json(d, s.id);
end $$;

-- Stand doorgeven en die van de ander ophalen. Een duel duurt 60 seconden. De score kan niet sneller stijgen
-- dan een mens kan spelen. Winnaar 20 XP, gelijk 15, verliezer 10: meedoen loont altijd.
create or replace function public.student_duel_state(p_token uuid, p_id uuid, p_score integer default 0, p_klaar boolean default false)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; d public.duels; ik_a boolean; sec numeric; v integer;
begin
  s := public._student_from_token(p_token);
  select * into d from public.duels where id = p_id and (a = s.id or b = s.id) for update;
  if not found then return json_build_object('error', 'duel_weg'); end if;
  ik_a := d.a = s.id;
  if d.status = 'open' then
    update public.duels set gezien_a = now() where id = d.id returning * into d;
  elsif d.status = 'bezig' then
    sec := extract(epoch from now() - d.start_om);
    v := least(greatest(coalesce(p_score, 0), 0), greatest(0, floor(least(sec, 62) * 8))::integer);
    if ik_a and not d.klaar_a then update public.duels set score_a = greatest(score_a, v), klaar_a = coalesce(p_klaar, false) and sec >= 55 where id = d.id returning * into d;
    elsif not ik_a and not d.klaar_b then update public.duels set score_b = greatest(score_b, v), klaar_b = coalesce(p_klaar, false) and sec >= 55 where id = d.id returning * into d; end if;
    if (d.klaar_a and d.klaar_b) or sec > 66 then
      update public.duels set status = 'klaar' where id = d.id returning * into d;
      if d.score_a > 0 then perform public._award(d.a, case when d.score_a > d.score_b then 20 when d.score_a = d.score_b then 15 else 10 end); end if;
      if d.score_b > 0 then perform public._award(d.b, case when d.score_b > d.score_a then 20 when d.score_a = d.score_b then 15 else 10 end); end if;
    end if;
  end if;
  return public._duel_json(d, s.id);
end $$;

create or replace function public.student_duel_stop(p_token uuid)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  delete from public.duels where a = s.id and status = 'open';
end $$;

-- ---------------------------------------------------------------- dagmissies
-- Elke dag drie missies, voor iedereen dezelfde. De server telt zelf na of ze gehaald zijn. Per missie 25 XP
-- en 40 extra als alle drie klaar zijn. Een dag overslaan kost niets. Gelijk aan js/data/dagmissies.js.
alter table public.students add column if not exists daily_day date;
alter table public.students add column if not exists daily_done text[] not null default '{}';

create or replace function public.student_daily(p_token uuid)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; dag integer := current_date - date '2026-01-01'; ids text[]; gedaan text[]; id text; n integer; doel integer; uit jsonb := '[]'::jsonb; nieuw integer := 0;
  poel_a text[] := array['spellen2', 'nieuw1', 'sterren3']; poel_b text[] := array['eindeloos1', 'ontdek1', 'pro1']; poel_c text[] := array['duel1', 'toren1', 'spellen3'];
begin
  s := public._student_from_token(p_token);
  select * into s from public.students st where st.id = s.id for update;
  gedaan := case when s.daily_day = current_date then s.daily_done else '{}' end;
  ids := array[poel_a[1 + dag % 3], poel_b[1 + (dag / 3 + dag) % 3], poel_c[1 + (dag * 2 + dag / 3) % 3]];
  foreach id in array ids loop
    doel := right(id, 1)::integer;
    n := case left(id, length(id) - 1)
      when 'spellen' then (select count(distinct module_id) from public.progress p where p.student_id = s.id and p.updated_at >= current_date and p.module_id !~ '^(missie|maak|film|duel)-')
      when 'nieuw' then (select count(*) from public.progress p where p.student_id = s.id and p.completed_at >= current_date)
      when 'sterren' then (select coalesce(sum(p.stars), 0) from public.progress p where p.student_id = s.id and p.completed_at >= current_date)
      when 'eindeloos' then (select count(*) from public.progress p where p.student_id = s.id and p.updated_at >= current_date and p.level = 'eindeloos' and p.module_id <> 'duel-oefen')
      when 'ontdek' then (select count(*) from public.progress p where p.student_id = s.id and p.updated_at >= current_date and p.module_id ~ '^(missie|maak|film)-')
      when 'pro' then (select count(*) from public.progress p where p.student_id = s.id and p.updated_at >= current_date and p.stars > 0 and p.level in ('pro', 'master'))
      when 'duel' then (select count(*) from public.duels d where (d.a = s.id or d.b = s.id) and d.status = 'klaar' and d.created_at >= current_date)
        + (select count(*) from public.progress p where p.student_id = s.id and p.updated_at >= current_date and p.module_id = 'duel-oefen')
      when 'toren' then (select count(*) from public.progress p where p.student_id = s.id and p.updated_at >= current_date and p.module_id = 'datatoren') end;
    if n >= doel and not (id = any (gedaan)) then gedaan := gedaan || id; nieuw := nieuw + 25; if cardinality(gedaan) = 3 then nieuw := nieuw + 40; end if; end if;
    uit := uit || jsonb_build_object('id', id, 'n', least(n, doel), 'doel', doel, 'klaar', id = any (gedaan));
  end loop;
  if nieuw > 0 then
    update public.students st set daily_day = current_date, daily_done = gedaan where st.id = s.id;
    s := public._award(s.id, nieuw);
  end if;
  return json_build_object('missies', uit, 'verdiend', nieuw, 'xp', s.xp, 'coins', s.coins);
end $$;

-- ---------------------------------------------------------------- rechten

-- Eerst alles dicht, dan precies openzetten wat nodig is. Row Level Security beslist daarna per rij.
revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all sequences in schema public from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
-- Ook wat er later bij komt, begint dicht.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
-- Links delen staat in supabase/links.sql. Is dat al gedraaid, zet dan de rechten daarvan weer goed.
do $$ begin if to_regprocedure('public._links_rechten()') is not null then perform public._links_rechten(); end if; end $$;

grant select on public.classroom_state, public.items to anon, authenticated;
grant select on public.teachers, public.audit_log to authenticated;
grant select, update on public.platform_settings to authenticated;
grant insert, update, delete on public.classroom_state to authenticated;
grant select, insert, update, delete on public.classes, public.students to authenticated;
grant select, delete on public.progress, public.exit_tickets, public.lesson_progress, public.poll_votes to authenticated;

-- Voor leerlingen (zonder account): elke functie controleert zelf het sessietoken.
grant execute on function
  public.public_classes(), public.login_config(), public.level_for_xp(integer),
  public.student_login(text, text), public.student_logout(uuid), public.student_me(uuid), public.student_my_data(uuid),
  public.student_save_progress(uuid, text, text, integer, integer, integer, text[]), public.student_add_badges(uuid, text[]),
  public.student_update_avatar(uuid, jsonb), public.student_open_lootbox(uuid), public.student_arcade_round(uuid),
  public.student_submit_exit_ticket(uuid, text, integer, text, text), public.student_lesson_step(uuid, text, integer, integer[]),
  public.student_vote(uuid, uuid, integer), public.student_class_stars(uuid), public.student_here(uuid, text, text, boolean), public.student_daily(uuid),
  public.student_duel_start(uuid, text), public.student_duel_state(uuid, uuid, integer, boolean), public.student_duel_stop(uuid)
to anon, authenticated;
-- Voor docenten: elke functie controleert is_teacher().
grant execute on function
  public.is_teacher(), public.teacher_add_students(uuid, jsonb), public.teacher_reset_code(uuid), public.teacher_class_stars(uuid),
  public.teacher_logout_students(uuid), public.teacher_clear_waits(), public.teacher_security_status(), public.teacher_log(text),
  public.teacher_follow(uuid, integer), public.teacher_live(uuid, text), public.teacher_hand_down(uuid),
  public.teacher_move_students(uuid[], uuid, boolean, boolean, boolean)
to authenticated;

-- Losse uitbreiding (supabase/feedback.sql): die rechten zijn hierboven ook dichtgezet, dus weer openzetten.
do $$ begin
  if to_regprocedure('public._feedback_rechten()') is not null then perform public._feedback_rechten(); end if;
end $$;

-- ---------------------------------------------------------------- startdata

insert into public.classroom_state (class_id, sound_locked) values (null, true)
on conflict do nothing;

insert into public.classes (code, name, school_year) values
  ('A1A', 'A1A', '2026-2027'),
  ('A1B+G1A', 'A1B + G1A', '2026-2027'),
  ('H1A', 'H1A', '2026-2027'),
  ('H1B', 'H1B', '2026-2027')
on conflict (code) do nothing;

-- BEGIN items (gegenereerd door tools/genereer-items-sql.mjs uit js/core/catalog.js; niet met de hand aanpassen)
insert into public.items (id, slot, rarity, start, unlock_level, in_box) values
  ('bot', 'figuur', 'gewoon', true, null, false),
  ('blob', 'figuur', 'gewoon', true, null, false),
  ('astro', 'figuur', 'gewoon', true, null, false),
  ('paard', 'figuur', 'zeldzaam', false, 2, false),
  ('vos', 'figuur', 'zeldzaam', false, 4, false),
  ('uil', 'figuur', 'zeldzaam', false, 6, false),
  ('spook', 'figuur', 'zeldzaam', false, null, true),
  ('kat', 'figuur', 'episch', false, null, true),
  ('kubus', 'figuur', 'episch', false, null, true),
  ('draak', 'figuur', 'legendarisch', false, null, true),
  ('violet', 'skin', 'gewoon', true, null, false),
  ('cyaan', 'skin', 'gewoon', true, null, false),
  ('volt', 'skin', 'gewoon', true, null, false),
  ('koraal', 'skin', 'gewoon', false, 2, false),
  ('amber', 'skin', 'gewoon', false, 3, false),
  ('mint', 'skin', 'gewoon', false, null, true),
  ('roze', 'skin', 'gewoon', false, null, true),
  ('oceaan', 'skin', 'gewoon', false, null, true),
  ('lava', 'skin', 'gewoon', false, null, true),
  ('neon-strepen', 'skin', 'zeldzaam', false, null, true),
  ('snoep', 'skin', 'zeldzaam', false, null, true),
  ('camo', 'skin', 'zeldzaam', false, null, true),
  ('galaxy', 'skin', 'episch', false, null, true),
  ('holo', 'skin', 'episch', false, null, true),
  ('goud', 'skin', 'legendarisch', false, null, true),
  ('geen', 'extra', 'gewoon', true, null, false),
  ('koptelefoon', 'extra', 'gewoon', true, null, false),
  ('pet', 'extra', 'gewoon', false, 2, false),
  ('vizier', 'extra', 'gewoon', false, 3, false),
  ('bloem', 'extra', 'gewoon', false, null, true),
  ('sjaal', 'extra', 'gewoon', false, null, true),
  ('ster', 'extra', 'gewoon', false, null, true),
  ('halo', 'extra', 'zeldzaam', false, null, true),
  ('hoorns', 'extra', 'zeldzaam', false, null, true),
  ('vleugels', 'extra', 'episch', false, null, true),
  ('kroon', 'extra', 'legendarisch', false, null, true),
  ('bg-violet', 'achtergrond', 'gewoon', true, null, false),
  ('bg-zee', 'achtergrond', 'gewoon', true, null, false),
  ('bg-gras', 'achtergrond', 'gewoon', false, 2, false),
  ('bg-nacht', 'achtergrond', 'gewoon', false, 5, false),
  ('bg-zon', 'achtergrond', 'gewoon', false, null, true),
  ('bg-stadion', 'achtergrond', 'zeldzaam', false, null, true),
  ('bg-grid', 'achtergrond', 'episch', false, null, true),
  ('bg-aurora', 'achtergrond', 'episch', false, null, true),
  ('bg-vuurwerk', 'achtergrond', 'legendarisch', false, null, true)
on conflict (id) do update set slot = excluded.slot, rarity = excluded.rarity, start = excluded.start,
  unlock_level = excluded.unlock_level, in_box = excluded.in_box;
delete from public.items where id not in ('bot', 'blob', 'astro', 'paard', 'vos', 'uil', 'spook', 'kat', 'kubus', 'draak', 'violet', 'cyaan', 'volt', 'koraal', 'amber', 'mint', 'roze', 'oceaan', 'lava', 'neon-strepen', 'snoep', 'camo', 'galaxy', 'holo', 'goud', 'geen', 'koptelefoon', 'pet', 'vizier', 'bloem', 'sjaal', 'ster', 'halo', 'hoorns', 'vleugels', 'kroon', 'bg-violet', 'bg-zee', 'bg-gras', 'bg-nacht', 'bg-zon', 'bg-stadion', 'bg-grid', 'bg-aurora', 'bg-vuurwerk');
-- END items

-- Jezelf docent maken (eenmalig, na aanmaken van je account in Authentication > Users):
--   insert into public.teachers (user_id, display_name)
--   select id, 'Docent' from auth.users where email = '<jouw e-mailadres>';
