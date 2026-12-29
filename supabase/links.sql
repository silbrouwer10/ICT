-- ICTassen: links van de docent (hoort bij supabase/schema.sql)
-- ---------------------------------------------------------------------------
-- Draai dit in Supabase > SQL Editor, na schema.sql. Het mag vaker, en ook na andere losse bestanden.
-- Het verandert niets aan bestaande klassen, leerlingen of voortgang.
--
-- De docent deelt een link met één klas (class_id) of met alle klassen (null). Leerlingen halen hem op met
-- hun sessietoken: wie niet is ingelogd, ziet geen links. Of iemand klikt, slaan we niet op.
-- ---------------------------------------------------------------------------

create table if not exists public.shared_links (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid references public.classes (id) on delete cascade,
  url        text not null check (char_length(url) <= 2000 and url ~ '^(https?://[^[:space:]<>"]+|#/[A-Za-z0-9/?=&_-]*)$'),
  titel      text not null check (char_length(titel) between 1 and 80),
  tot        timestamptz,                       -- leeg = blijft staan tot de docent hem weghaalt
  created_at timestamptz not null default now()
);
create index if not exists shared_links_class on public.shared_links (class_id);
alter table public.shared_links enable row level security;
drop policy if exists links_teacher on public.shared_links;
create policy links_teacher on public.shared_links for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

-- Seintje voor de leerlingschermen, via de rij voor alle klassen. De link zelf staat daar niet in.
alter table public.classroom_state add column if not exists links_at timestamptz;
create or replace function public._links_seintje()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.classroom_state (class_id, links_at) values (null, clock_timestamp())
  on conflict ((class_id is null)) where class_id is null do update set links_at = excluded.links_at;
  return null;
end $$;
drop trigger if exists shared_links_seintje on public.shared_links;
create trigger shared_links_seintje after insert or update or delete on public.shared_links
for each statement execute function public._links_seintje();

create or replace function public.student_links(p_token uuid)
returns json
language plpgsql stable security definer set search_path = ''
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  return coalesce((select json_agg(json_build_object('id', l.id, 'url', l.url, 'titel', l.titel, 'tot', l.tot) order by l.created_at desc)
    from (select * from public.shared_links where (class_id is null or class_id = s.class_id) and (tot is null or tot > now())
          order by created_at desc limit 20) l), '[]'::json);
end $$;

-- Eerst dicht, dan precies open wat nodig is. schema.sql roept dit ook aan, omdat het zelf alle rechten opnieuw zet.
create or replace function public._links_rechten()
returns void
language plpgsql volatile set search_path = ''
as $$
begin
  revoke all on public.shared_links from public, anon, authenticated;
  revoke execute on function public._links_seintje(), public._links_rechten(), public.student_links(uuid) from public, anon, authenticated;
  grant select, insert, update, delete on public.shared_links to authenticated;
  grant execute on function public.student_links(uuid) to anon, authenticated;
end $$;
select public._links_rechten();

-- Laat de API de nieuwe tabel en functie meteen kennen.
notify pgrst, 'reload schema';
