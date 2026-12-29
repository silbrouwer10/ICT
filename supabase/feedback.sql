-- ICTassen — feedback over het platform (knop op iedere pagina, tabblad Feedback in beheer)
-- ---------------------------------------------------------------------------
-- Draai dit in Supabase > SQL Editor, nadat schema.sql er een keer in heeft gestaan. Het staat los van
-- andere wijzigingen en je kunt het zo vaak draaien als je wilt: bestaande feedback blijft staan.
--
-- Privacy:
--   * Bij feedback van een ingelogde leerling bewaren we wie het was (schuilnaam). De leerling leest dat
--     in het venster. Zonder inloggen bewaren we niets over de afzender, ook geen netwerkadres.
--   * E-mailadressen en telefoonnummers in de tekst worden weggehaald vóór het opslaan.
--   * Feedback wordt na een jaar vanzelf gewist, en meteen als de leerling wordt verwijderd.
--   * Alleen docenten kunnen feedback lezen. Een leerling ziet alleen de eigen feedback, bij Privacy.
-- ---------------------------------------------------------------------------

create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid references public.students (id) on delete cascade,
  bron       text not null check (bron in ('leerling', 'bezoeker', 'docent')),
  soort      text not null check (soort in ('idee', 'kapot', 'lastig', 'leuk')),
  tekst      text not null check (char_length(tekst) between 3 and 500),
  pagina     text not null check (pagina ~ '^[a-z0-9/-]{1,80}$'),
  apparaat   text check (apparaat in ('laptop', 'tablet', 'telefoon')),
  klaar      boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists feedback_created_idx on public.feedback (created_at desc);
create index if not exists feedback_student_idx on public.feedback (student_id);
alter table public.feedback enable row level security;

drop policy if exists feedback_teacher on public.feedback;
create policy feedback_teacher on public.feedback for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));

-- Haalt e-mailadressen en telefoonnummers uit de tekst. Gewone getallen zoals scores blijven staan.
create or replace function public._feedback_schoon(p_tekst text)
returns text
language sql immutable set search_path = ''
as $$
  select left(trim(regexp_replace(regexp_replace(coalesce(p_tekst, ''),
    '[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+', '[e-mail weggehaald]', 'g'),
    '(\+|\m0)[\s().-]{0,2}\d([\s().-]{0,2}\d){7,13}', '[nummer weggehaald]', 'g')), 500)
$$;

-- Feedback versturen. Zonder token kan ook (inlogscherm, of een docent in beheer).
-- Geeft {ok: true} of {error: te_kort | te_veel}.
create or replace function public.send_feedback(p_token uuid, p_soort text, p_tekst text, p_pagina text, p_apparaat text default null)
returns json
language plpgsql volatile security definer set search_path = ''
as $$
declare s public.students; v_bron text := 'bezoeker'; v_tekst text := public._feedback_schoon(left(p_tekst, 2000)); n integer; pag text := lower(coalesce(p_pagina, ''));
begin
  if p_token is not null then s := public._student_from_token(p_token); v_bron := 'leerling';
  elsif public.is_teacher() then v_bron := 'docent'; end if;
  if char_length(v_tekst) < 3 then return json_build_object('error', 'te_kort'); end if;

  -- Rem tegen spammen: 10 per dag per leerling, en 30 per uur voor iedereen zonder inlog samen.
  perform pg_advisory_xact_lock(hashtext('feedback:' || coalesce(s.id::text, v_bron)));
  if v_bron = 'leerling' then
    select count(*) into n from public.feedback f where f.student_id = s.id and f.created_at > now() - interval '1 day';
    if n >= 10 then return json_build_object('error', 'te_veel'); end if;
  elsif v_bron = 'bezoeker' then
    select count(*) into n from public.feedback f where f.bron = 'bezoeker' and f.created_at > now() - interval '1 hour';
    if n >= 30 then return json_build_object('error', 'te_veel'); end if;
  end if;

  delete from public.feedback f where f.created_at < now() - interval '1 year';
  insert into public.feedback (student_id, bron, soort, tekst, pagina, apparaat)
  values (s.id, v_bron, p_soort, v_tekst, case when pag ~ '^[a-z0-9/-]{1,80}$' then pag else 'onbekend' end,
          case when p_apparaat in ('laptop', 'tablet', 'telefoon') then p_apparaat end);
  return json_build_object('ok', true);
end $$;

-- Recht op inzage: de eigen feedback van deze leerling.
create or replace function public.student_my_feedback(p_token uuid)
returns json
language plpgsql stable security definer set search_path = ''
as $$
declare s public.students;
begin
  s := public._student_from_token(p_token);
  return coalesce((select json_agg(json_build_object('soort', f.soort, 'tekst', f.tekst, 'pagina', f.pagina, 'apparaat', f.apparaat, 'verstuurd', f.created_at) order by f.created_at desc)
                     from public.feedback f where f.student_id = s.id), '[]'::json);
end $$;

-- Rechten. Een eigen functie, omdat schema.sql eerst alles dichtzet en deze daarna weer aanroept.
create or replace function public._feedback_rechten()
returns void
language plpgsql volatile set search_path = ''
as $$
begin
  revoke all on public.feedback from public, anon, authenticated;
  grant select, delete on public.feedback to authenticated;
  grant update (klaar) on public.feedback to authenticated;
  revoke execute on function public._feedback_schoon(text), public._feedback_rechten() from public, anon, authenticated;
  revoke execute on function public.send_feedback(uuid, text, text, text, text), public.student_my_feedback(uuid) from public;
  grant execute on function public.send_feedback(uuid, text, text, text, text), public.student_my_feedback(uuid) to anon, authenticated;
end $$;
select public._feedback_rechten();

-- De site meteen laten weten dat er nieuwe functies zijn.
notify pgrst, 'reload schema';
