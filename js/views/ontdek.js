// Missies: het echte internet op. Web-missies met bewijs, en korte films met een kijkopdracht.
import { MISSIES, missieKey } from '../data/missies.js';
import { VIDEOS, filmKey } from '../data/videos.js';
import { coverSVG } from '../core/covers.js';
import { classroomState, onClassroomState, soundAllowed } from '../core/classroom-live.js';
import { homeMode } from '../core/session.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const EERST = 9;
const klaar = (student, key) => (student.progress || []).some((p) => p.moduleId === key && p.stars > 0);

/** Waarom kan de leerling nu geen film kijken? Lege tekst = het mag. */
export function filmSlot() {
  const st = classroomState();
  if (soundAllowed(homeMode.get())) return '';
  if (st.soundLocked || !st.homeModeAllowed) return 'Je docent heeft geluid en video nu uitgezet. Vraag of het aan mag, of kijk na de les.';
  return 'Zet eerst je geluid aan met de knop rechtsboven.';
}

export function renderOntdek(root, student) {
  const nu = MISSIES.find((m) => !klaar(student, missieKey(m.id))) || MISSIES[0];
  const aantal = MISSIES.filter((m) => klaar(student, missieKey(m.id))).length;
  const kaart = (m, i) => `
    <a class="game" href="#/missie/${m.id}" style="--i:${Math.min(i, 9)}">
      <div class="game__cover">${coverSVG(missieKey(m.id))}${klaar(student, missieKey(m.id)) ? `<span class="ont-klaar">${icon('check', { size: 16 })} Gehaald</span>` : ''}</div>
      <div class="game__body"><h3>${esc(m.titel)}</h3><p>${esc(m.pitch)}</p>
        <div class="game__meta"><span>${icon('external-link', { size: 14 })} ${esc(m.site)}</span><span>${m.minuten} min</span></div></div>
    </a>`;
  // Wat je nog niet hebt gedaan staat vooraan.
  const rij = MISSIES.filter((m) => m !== nu).sort((a, b) => klaar(student, missieKey(a.id)) - klaar(student, missieKey(b.id)));
  const film = (v) => `
    <a class="film" href="#/film/${v.id}">
      <span class="film__beeld" style="--h:${v.tint}">${icon(klaar(student, filmKey(v.id)) ? 'check' : 'play', { size: 30 })}</span>
      <b>${esc(v.titel)}</b><small>${esc(v.kanaal)}</small>
    </a>`;

  root.innerHTML = `
    <header class="page-head"><h1>Missies</h1><p>Ga het echte internet op. Zoek, maak of kraak iets en kom terug met bewijs.</p></header>
    <a class="now" href="#/missie/${nu.id}">
      <div class="now__cover">${coverSVG(missieKey(nu.id))}</div>
      <div class="now__text"><span class="eyebrow">${aantal ? `${aantal} van ${MISSIES.length} missies gehaald` : 'Jouw eerste missie'}</span><h2>${esc(nu.titel)}</h2><p>${esc(nu.pitch)}</p></div>
      <span class="btn btn--primary btn--lg now__go">${icon('compass', { size: 20 })} Op missie</span>
    </a>
    <h2 class="section-title">Alle missies</h2>
    <div class="games">${rij.slice(0, EERST).map(kaart).join('')}</div>
    ${rij.length > EERST ? `<p class="meer"><button type="button" class="btn btn--lg" data-act="meer">Laat alle ${MISSIES.length} missies zien</button></p>` : ''}
    ${VIDEOS.length ? `<h2 class="section-title">Kort kijken</h2><p class="film-slot" role="status"></p><div class="films">${VIDEOS.map(film).join('')}</div>` : ''}`;

  // Eerst een overzichtelijk rijtje. Wie meer wil, klikt door.
  root.querySelector('[data-act="meer"]')?.addEventListener('click', (e) => {
    const lijst = root.querySelector('.games');
    lijst.insertAdjacentHTML('beforeend', rij.slice(EERST).map(kaart).join(''));
    lijst.children[EERST].focus({ preventScroll: true }); e.target.closest('.meer').remove();
  });

  const slot = root.querySelector('.film-slot');
  if (!slot) return undefined;
  const verf = () => {
    const w = filmSlot();
    slot.innerHTML = w ? `${icon('lock', { size: 16 })} ${esc(w)}` : '';
    slot.hidden = !w; root.querySelector('.films').classList.toggle('is-slot', Boolean(w));
  };
  const stop = onClassroomState(verf); addEventListener('ictassen:geluid', verf);
  return () => { stop(); removeEventListener('ictassen:geluid', verf); };
}
