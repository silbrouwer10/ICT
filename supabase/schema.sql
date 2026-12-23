-- ICTassen — Supabase-schema (Modus B van de sync-adapter)
-- ---------------------------------------------------------------------------
-- Draai dit één keer in Supabase > SQL Editor. Het script is idempotent: je kunt het ook
-- opnieuw draaien op een bestaande database (bijv. na een update van de site). Bestaande klassen,
-- leerlingen en voortgang blijven staan.
--
-- Privacy-ontwerp (zie docs/privacy-docent.md):
--   * Er staan GEEN echte namen, e-mailadressen of IP-adressen van leerlingen in deze database.
--   * Leerlingen hebben geen Supabase-account. Ze loggen in met alleen hun eigen 3-cijferige code via
--     student_login(). Die geeft een sessietoken terug (12 uur geldig). De code is een gemak, geen
--     geheim: hij voorkomt verkeerd klikken. Raden wordt afgeremd per netwerk (zie login_failures).
--   * Munten, lootboxes en vrijgespeelde items worden alleen op de server berekend. De kansen staan
--     open op de site. Er is geen echt geld en munten zijn niet te kopen of in te wisselen.
--   * Leerlingen kunnen GEEN tabel direct lezen of schrijven. Alles loopt via de student_*-functies
--     hieronder, die het token controleren en alleen de eigen rij aanraken.
--   * Docenten zijn gewone Supabase Auth-gebruikers die in public.teachers staan. Alleen zij komen
--     via Row Level Security bij de tabellen.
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
-- Elke code hoort bij precies één leerling die niet gearchiveerd is.
create unique index if not exists students_login_code_uniek on public.students (login_code) where status <> 'archived';

-- Mislukte inlogpogingen per netwerk (gehasht, met een dagzout), om het raden van codes af te remmen.
-- Rijen ouder dan een uur worden bij elke nieuwe poging opgeruimd.
create table if not exists public.login_failures (
  ip_hash text not null,
  at      timestamptz not null default now()
);
create index if not exists login_failures_idx on public.login_failures (ip_hash, at);

-- Alle avatar-items. Wordt gevuld vanuit js/core/catalog.js (zie onderaan, 'startdata').
create table if not exists public.items (
  id           text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  slot         text not null check (slot in ('figuur', 'skin', 'extra', 'achtergrond')),
  rarity       text not null check (rarity in ('gewoon', 'zeldzaam', 'episch', 'legendarisch')),
  start        boolean not null default false,
  unlock_level integer,
  in_box       boolean not null default false
);

create table if not exists public.student_sessions (
  token      uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '12 hours'
);
create index if not exists student_sessions_student_idx on public.student_sessions (student_id);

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

create or replace function public.is_teacher()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.teachers where user_id = auth.uid()) $$;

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

drop policy if exists teachers_self on public.teachers;
create policy teachers_self on public.teachers for select to authenticated using (user_id = auth.uid());

drop policy if exists classes_teacher on public.classes;
create policy classes_teacher on public.classes for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists students_teacher on public.students;
create policy students_teacher on public.students for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists sessions_teacher on public.student_sessions;
create policy sessions_teacher on public.student_sessions for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists progress_teacher on public.progress;
create policy progress_teacher on public.progress for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists tickets_teacher on public.exit_tickets;
create policy tickets_teacher on public.exit_tickets for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists lessonprog_teacher on public.lesson_progress;
create policy lessonprog_teacher on public.lesson_progress for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists items_read_all on public.items;
create policy items_read_all on public.items for select to anon, authenticated using (true);

drop policy if exists state_read_all on public.classroom_state;
create policy state_read_all on public.classroom_state for select to anon, authenticated using (true);
drop policy if exists state_teacher_write on public.classroom_state;
create policy state_teacher_write on public.classroom_state for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- Realtime: leerlingschermen luisteren naar wijzigingen in de pauze/geluidsstand.
do $$ begin
  alter publication supabase_realtime add table public.classroom_state;
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------- leerlingfuncties (anon)

-- Interne helper: geldig token -> leerling. Blokkering van leerling of klas werkt direct.
create or replace function public._student_from_token(p_token uuid)
returns public.students
language plpgsql stable security definer set search_path = public
as $$
declare s public.students;
begin
  select st.* into s
  from public.student_sessions ss
  join public.students st on st.id = ss.student_id
  join public.classes c on c.id = st.class_id
  where ss.token = p_token and ss.expires_at > now()
    and st.status = 'active' and c.status = 'active';
  if not found then raise exception 'sessie_ongeldig' using errcode = '28000'; end if;
  return s;
end $$;
revoke all on function public._student_from_token(uuid) from public, anon, authenticated;

-- Actieve klascodes, voor de klaskeuze op het loginscherm.
create or replace function public.public_classes()
returns table (code text)
language sql stable security definer set search_path = public
as $$ select code from public.classes where status = 'active' order by code $$;

-- Oude functies uit de eerste versie (klas + schuilnaam + pin).
drop function if exists public.class_roster(text);
drop function if exists public.student_login(text, text, text);
drop function if exists public.teacher_reset_pin(uuid, text);
drop function if exists public.teacher_add_students(uuid, jsonb);

-- Level uit XP, gelijk aan js/core/xp.js: level n kost 25*(n-1)*(n+2) XP.
create or replace function public.level_for_xp(p_xp integer)
returns integer
language plpgsql immutable set search_path = public
as $$
declare n integer := 1;
begin
  while coalesce(p_xp, 0) >= 25 * n * (n + 3) loop n := n + 1; end loop;
  return n;
end $$;

-- Een vrije code van 3 cijfers (100-999), die geen andere niet-gearchiveerde leerling heeft.
create or replace function public._new_login_code()
returns text
language plpgsql volatile security definer set search_path = public
as $$
declare c text; i integer := 0;
begin
  loop
    c := (100 + floor(random() * 900))::int::text;
    exit when not exists (select 1 from public.students where login_code = c and status <> 'archived');
    i := i + 1;
    if i > 5000 then raise exception 'geen_codes_meer'; end if;
  end loop;
  return c;
end $$;
revoke all on function public._new_login_code() from public, anon, authenticated;

-- Bestaande leerlingen zonder code krijgen er één.
do $$ declare r record; begin
  for r in select id from public.students where login_code is null order by created_at loop
    update public.students set login_code = public._new_login_code() where id = r.id;
  end loop;
end $$;

-- Wie uit het archief terugkomt, krijgt een nieuwe code als de oude intussen weer in gebruik is.
create or replace function public._students_code_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.login_code is null or (new.status <> 'archived' and exists (
       select 1 from public.students o where o.login_code = new.login_code and o.status <> 'archived' and o.id <> new.id)) then
    new.login_code := public._new_login_code();
  end if;
  return new;
end $$;
drop trigger if exists students_code_guard on public.students;
create trigger students_code_guard before insert or update of status, login_code on public.students
for each row execute function public._students_code_guard();
revoke all on function public._students_code_guard() from public, anon, authenticated;

-- Inloggen met alleen de code. Geeft {token, student} of {error: onjuiste_code | geblokkeerd |
-- klas_niet_actief | even_wachten}. Na 40 foute codes in 10 minuten vanaf hetzelfde netwerk volgt
-- een korte wachttijd (een hele klas deelt meestal één netwerk, dus de grens ligt bewust ruim).
create or replace function public.student_login(p_code text)
returns json
language plpgsql volatile security definer set search_path = public, extensions
as $$
declare s public.students; c public.classes; t uuid; ip text; h text;
begin
  ip := coalesce(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), 'onbekend');
  h := encode(digest(ip || ':' || current_date::text, 'sha256'), 'hex');
  if (select count(*) from public.login_failures where ip_hash = h and at > now() - interval '10 minutes') >= 40 then
    return json_build_object('error', 'even_wachten');
  end if;

  select * into s from public.students where login_code = trim(p_code) and status <> 'archived';
  if not found or coalesce(p_code, '') !~ '^\s*\d{3}\s*$' then
    delete from public.login_failures where at < now() - interval '1 hour';
    insert into public.login_failures (ip_hash) values (h);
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
  delete from public.student_sessions where student_id = s.id and expires_at < now();
  insert into public.student_sessions (student_id) values (s.id) returning token into t;

  return json_build_object('token', t, 'student', json_build_object(
    'id', s.id, 'pseudonym', s.pseudonym, 'class_id', c.id, 'class_code', c.code,
    'avatar', s.avatar, 'xp', s.xp, 'coins', s.coins, 'badges', s.badges, 'streak_days', s.streak_days));
end $$;

create or replace function public.student_me(p_token uuid)
returns json
language plpgsql stable security definer set search_path = public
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

-- XP-winst per aanroep is begrensd, zodat een gemanipuleerde client niet onbeperkt XP kan geven.
create or replace function public.student_save_progress(
  p_token uuid, p_module text, p_level text, p_score integer, p_stars integer, p_xp_gain integer, p_badges text[] default '{}')
returns json
language plpgsql volatile security definer set search_path = public
as $$
declare s public.students; gain integer := least(greatest(coalesce(p_xp_gain, 0), 0), 250);
begin
  s := public._student_from_token(p_token);
  insert into public.progress as p (student_id, module_id, level, best_score, stars, attempts, completed_at)
  values (s.id, p_module, p_level, greatest(p_score, 0), least(greatest(p_stars, 0), 3), 1,
          case when p_stars > 0 then now() end)
  on conflict (student_id, module_id, level) do update
     set best_score   = greatest(p.best_score, excluded.best_score),
         stars        = greatest(p.stars, excluded.stars),
         attempts     = p.attempts + 1,
         completed_at = coalesce(p.completed_at, excluded.completed_at),
         updated_at   = now();
  update public.students
     set xp = xp + gain,
         coins = coins + gain,
         badges = (select coalesce(array_agg(distinct b), '{}') from unnest(badges || coalesce(p_badges, '{}')) b
                   where b ~ '^[a-z0-9-]{2,40}$')
   where id = s.id returning * into s;
  return json_build_object('xp', s.xp, 'coins', s.coins, 'badges', s.badges);
end $$;

-- Badges toekennen die niet bij een module horen (bijv. avatar aangepast, exit-tickets).
create or replace function public.student_add_badges(p_token uuid, p_badges text[])
returns text[]
language plpgsql volatile security definer set search_path = public
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  update public.students
     set badges = (select coalesce(array_agg(distinct b), '{}') from unnest(badges || coalesce(p_badges, '{}')) b
                   where b ~ '^[a-z0-9-]{2,40}$')
   where id = s.id returning * into s;
  return s.badges;
end $$;

-- Alleen items die de leerling echt heeft (start, level of lootbox) mogen aan.
create or replace function public.student_update_avatar(p_token uuid, p_avatar jsonb)
returns void
language plpgsql volatile security definer set search_path = public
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
language plpgsql volatile security definer set search_path = public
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
language plpgsql volatile security definer set search_path = public
as $$
declare s public.students; n integer;
begin
  s := public._student_from_token(p_token);
  insert into public.exit_tickets (student_id, class_id, lesson_id, mood, learned, needs)
  values (s.id, s.class_id, p_lesson, p_mood, left(p_learned, 200), left(p_needs, 200))
  on conflict (student_id, lesson_id) do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    -- Eerste keer voor deze les: 25 munten als bedankje.
    update public.students set coins = coins + 25 where id = s.id;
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
language plpgsql volatile security definer set search_path = public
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
  if gain > 0 then
    update public.students set xp = xp + gain, coins = coins + gain where id = s.id returning * into s;
  end if;
  return json_build_object('xp', s.xp, 'coins', s.coins, 'done', nieuw);
end $$;

-- Een rondje in de arcade. Kost 15 munten, behalve tijdens speeltijd van de docent (dan gratis).
-- De arcade geeft geen XP of munten terug: het is ontspanning, geen manier om te verdienen.
create or replace function public.student_arcade_round(p_token uuid)
returns json
language plpgsql volatile security definer set search_path = public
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
language sql volatile security definer set search_path = public
as $$ delete from public.student_sessions where token = p_token $$;

-- ---------------------------------------------------------------- docentfuncties

-- Bulk toevoegen: p_rows = [{"pseudonym":"NeonVos"}, ...]. De database kiest voor iedereen een
-- vrije code. Geeft [{pseudonym, login_code}] terug van wie er echt bij is gekomen.
create or replace function public.teacher_add_students(p_class_id uuid, p_rows jsonb)
returns json
language plpgsql volatile security definer set search_path = public
as $$
declare r jsonb; nm text; out jsonb := '[]'::jsonb; code text;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    nm := trim(r->>'pseudonym');
    continue when nm is null or char_length(nm) not between 2 and 24;
    insert into public.students (class_id, pseudonym, login_code)
    values (p_class_id, nm, public._new_login_code())
    on conflict (class_id, pseudonym) do nothing
    returning login_code into code;
    if code is not null then
      out := out || jsonb_build_object('pseudonym', nm, 'login_code', code);
      code := null;
    end if;
  end loop;
  return out;
end $$;

-- Nieuwe code voor één leerling (bijv. als een code is uitgelekt). Wie nog met de oude code is
-- ingelogd, wordt uitgelogd.
create or replace function public.teacher_reset_code(p_student_id uuid)
returns text
language plpgsql volatile security definer set search_path = public
as $$
declare c text;
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  update public.students set login_code = public._new_login_code() where id = p_student_id returning login_code into c;
  delete from public.student_sessions where student_id = p_student_id;
  return c;
end $$;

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
create policy votes_teacher on public.poll_votes for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

create or replace function public.student_vote(p_token uuid, p_poll uuid, p_waarde integer)
returns json
language plpgsql volatile security definer set search_path = public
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
language plpgsql stable security definer set search_path = public
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  return (select coalesce(sum(p.stars), 0) from public.progress p join public.students st on st.id = p.student_id where st.class_id = s.class_id and st.status = 'active');
end $$;

create or replace function public.teacher_class_stars(p_class_id uuid)
returns integer
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_teacher() then raise exception 'geen_docent' using errcode = '42501'; end if;
  return (select coalesce(sum(p.stars), 0) from public.progress p join public.students st on st.id = p.student_id where st.class_id = p_class_id and st.status = 'active');
end $$;

-- ---------------------------------------------------------------- rechten

revoke all on all tables in schema public from anon;
grant select on public.classroom_state to anon;
grant execute on function public.public_classes()                                              to anon, authenticated;
grant execute on function public.student_add_badges(uuid, text[])                                to anon, authenticated;
grant execute on function public.student_login(text)                                             to anon, authenticated;
grant execute on function public.student_open_lootbox(uuid)                                      to anon, authenticated;
grant execute on function public.level_for_xp(integer)                                           to anon, authenticated;
grant select on public.items to anon, authenticated;
grant execute on function public.student_me(uuid)                                                to anon, authenticated;
grant execute on function public.student_save_progress(uuid, text, text, integer, integer, integer, text[]) to anon, authenticated;
grant execute on function public.student_update_avatar(uuid, jsonb)                              to anon, authenticated;
grant execute on function public.student_submit_exit_ticket(uuid, text, integer, text, text)    to anon, authenticated;
grant execute on function public.student_logout(uuid)                                            to anon, authenticated;
grant execute on function public.student_lesson_step(uuid, text, integer, integer[])  to anon, authenticated;
grant execute on function public.student_arcade_round(uuid)                                      to anon, authenticated;
revoke execute on function public.teacher_add_students(uuid, jsonb) from public, anon;
revoke execute on function public.teacher_reset_code(uuid)          from public, anon;
grant  execute on function public.teacher_add_students(uuid, jsonb) to authenticated;
grant  execute on function public.teacher_reset_code(uuid)          to authenticated;

grant execute on function public.student_vote(uuid, uuid, integer)                               to anon, authenticated;
grant execute on function public.student_class_stars(uuid)                                       to anon, authenticated;
revoke execute on function public.teacher_class_stars(uuid)         from public, anon;
grant  execute on function public.teacher_class_stars(uuid)         to authenticated;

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
