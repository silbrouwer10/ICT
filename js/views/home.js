// Start: het eerste scherm na inloggen. Bovenaan één duidelijke volgende stap, daaronder zelf kiezen.
// Loopt er een les en is die nog niet af? Dan staat alleen de les hier, zonder afleiding.
// Doel: een leerling van 12 weet binnen 3 seconden wat hij of zij nu kan doen.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { LESSEN } from '../data/lessen/index.js';
import { avatarSVG } from '../core/avatar.js';
import { coverSVG } from '../core/covers.js';
import { levelInfo } from '../core/xp.js';
import { getSync } from '../core/sync-adapter.js';
import { classroomState, onClassroomState } from '../core/classroom-live.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { DAGMISSIES } from '../data/dagmissies.js';
import { refresh } from '../core/session.js';
import { voorkeur, wereldById, dingSVG } from '../core/voorkeur.js';
import { feedback } from '../core/feedback.js';
import { lessonStatus } from '../arcade/gate.js';

const playable = () => MODULES.filter((m) => m.status !== 'gepland');

/** Spellen die bij je hobby's passen eerst. Niets gekozen? Dan blijft de volgorde zoals hij is. */
const opHobby = (lijst) => {
  const groepen = new Set(voorkeur().hobbys.map((id) => wereldById.get(id).groep));
  const past = (m) => m.hobbys.some((h) => groepen.has(h));
  return groepen.size ? [...lijst.filter(past), ...lijst.filter((m) => !past(m))] : lijst;
};

/** De les die nu loopt en nog niet klaar is (route en exit-ticket). Anders null. */
function lesBezig(student) {
  const st = classroomState();
  if (!st.activeLesson) return null;
  const les = lessonStatus(student, st.activeLesson);
  return les.exitDone && (les.routeDone || st.lessonPhase === 'exit') ? null : st.activeLesson;
}

/** Welke game is "de volgende stap"? Eerst iets wat je al speelde maar nog niet af is, anders de eerste game. */
export function nextGame(student) {
  const prog = student.progress || [];
  for (const m of playable()) {
    const levels = NIVEAUS.filter((n) => m.niveaus.includes(n.id) && n.id !== 'eindeloos');
    const played = prog.some((p) => p.moduleId === m.id);
    const next = levels.find((n) => !prog.some((p) => p.moduleId === m.id && p.level === n.id && p.stars > 0));
    if (played && next) return { m, level: next, verder: true };
  }
  const fresh = opHobby(playable()).find((m) => !prog.some((p) => p.moduleId === m.id));
  if (fresh) return { m: fresh, level: NIVEAUS[0], verder: false };
  const any = playable()[0];
  return any ? { m: any, level: NIVEAUS.find((n) => n.id === 'eindeloos') || NIVEAUS[0], verder: true, alles: true } : null;
}

function levelRing(lv) {
  const r = 52; const c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
    <defs><linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--c-violet)"/><stop offset=".6" stop-color="var(--c-cyan)"/><stop offset="1" stop-color="var(--c-volt)"/></linearGradient></defs>
    <circle cx="60" cy="60" r="${r}" class="ring__track"/>
    <circle cx="60" cy="60" r="${r}" class="ring__fill" stroke="url(#ring-g)" stroke-dasharray="${c}" style="--off:${c * (1 - lv.progress)}; --len:${c}"/>
  </svg>`;
}

function nowCard(student) {
  const st = classroomState();
  if (lesBezig(student)) {
    const les = LESSEN.find((l) => l.id === st.activeLesson);
    const exit = st.lessonPhase === 'exit';
    const mine = student.lessons?.find((l) => l.lessonId === st.activeLesson);
    const stappen = les?.stappen;
    const klaar = mine && stappen && mine.done.length >= stappen;
    const tekst = exit ? 'Tijd voor je exit-ticket. Het kost je maar een minuut.'
      : klaar ? 'Je hebt alle stappen gedaan. Vul je exit-ticket in en speel daarna vrij.'
        : mine?.done?.length ? `Je hebt ${mine.done.length} van de ${stappen || '?'} stappen gedaan. Ga verder waar je was.`
          : 'Je docent heeft de les gestart. Begin bij stap 1.';
    const naarExit = exit || klaar;
    return `
      <a class="now now--lesson" href="${naarExit ? `#/exit/${st.activeLesson}` : `#/les/${st.activeLesson}`}">
        <span class="now__pulse" aria-hidden="true"></span>
        <div class="now__text">
          <span class="eyebrow">Nu in de les</span>
          <h2>${esc(les?.titel || 'Les van vandaag')}</h2>
          <p>${tekst}</p>
        </div>
        <span class="btn btn--primary btn--lg now__go">${naarExit ? 'Exit-ticket' : mine?.done?.length ? 'Verder met de les' : 'Start de les'} ${icon('arrow-right', { size: 20 })}</span>
      </a>`;
  }
  const next = nextGame(student);
  if (!next) return '';
  const { m, level, verder, alles } = next;
  return `
    <a class="now" href="#/module/${m.id}?niveau=${level.id}&start=1">
      <div class="now__cover">${coverSVG(m.id)}</div>
      <div class="now__text">
        <span class="eyebrow">${alles ? 'Alles gehaald. Hoe ver kom je?' : verder ? 'Ga verder waar je was' : 'Begin hier'}</span>
        <h2>${esc(m.titel)}</h2>
        <p>${esc(m.pitch)}</p>
      </div>
      <span class="btn btn--primary btn--lg now__go">${icon('gamepad-2', { size: 20 })} Speel ${esc(level.label)}</span>
    </a>`;
}

/** Een rij om zelf uit te kiezen, met je hobby voorop. Het spel uit de grote kaart laten we weg. */
function moreGames(student) {
  const big = nextGame(student)?.m.id;
  const w = voorkeur().hobbys.map((id) => wereldById.get(id));
  // Elke dag een andere vier, en spellen die je nog niet kent gaan voor.
  const dag = Math.floor(Date.now() / 864e5);
  const kan = playable().filter((m) => m.id !== big);
  const draai = kan.map((_, i) => kan[(i + dag * 4) % kan.length]);
  const nieuw = (m) => !(student.progress || []).some((p) => p.moduleId === m.id);
  const list = opHobby([...draai.filter(nieuw), ...draai.filter((m) => !nieuw(m))]).slice(0, 4);
  if (!list.length) return '';
  return `
    <div class="kies-kop"><h2 class="section-title">Of kies zelf</h2>
      <a class="btn" href="#/voor-jou">${w.length ? `${dingSVG(w[0].id, 26)} Alles over ${esc(w[0].label.toLowerCase())}` : `${icon('sparkles', { size: 18 })} Kies je hobby`}</a></div>
    <section class="quick">
      ${list.map((m, i) => `
      <a class="quick__card" href="#/module/${m.id}" style="--i:${i}">
        ${coverSVG(m.id)}<b>${esc(m.titel)}</b>
      </a>`).join('')}
    </section>`;
}

async function toonDagmissies(vak) {
  const d = await (await getSync()).daily();
  if (!d?.missies || !vak.isConnected) return;
  const af = d.missies.filter((m) => m.klaar).length;
  vak.hidden = false;
  vak.innerHTML = `<h2 class="section-title">Doelen van vandaag <small>${af} van 3${af === 3 ? ', alles gehaald' : ''}</small></h2>
    <div class="dag__rij">${d.missies.map((m) => { const i = DAGMISSIES[m.id]; return i ? `<a class="dag__m ${m.klaar ? 'is-klaar' : ''}" href="${i.naar}"><span>${icon(m.klaar ? 'check' : i.ic, { size: 22 })}</span><div><b>${esc(i.t)}</b><small>${m.klaar ? 'Gehaald' : `${m.n} van ${m.doel} · 25 XP`}</small></div></a>` : ''; }).join('')}
      <div class="dag__bonus ${af === 3 ? 'is-klaar' : ''}">${icon('gift', { size: 24 })}<small>${af === 3 ? 'Bonus gepakt. Morgen zijn er nieuwe.' : 'Alle drie? 40 XP extra'}</small></div></div>`;
  if (d.verdiend) { feedback.coach(`Dagdoel gehaald: ${d.verdiend} XP en munten erbij.`, { type: 'goed', ms: 6000 }); refresh(); }
}

export function renderHome(root, student) {
  const lv = levelInfo(student.xp);
  const inLes = lesBezig(student);
  const stars = (student.progress || []).reduce((s, p) => s + (p.stars || 0), 0);
  const hour = new Date().getHours();
  const groet = hour < 12 ? 'Goedemorgen' : hour < 18 ? 'Hoi' : 'Goedenavond';

  root.innerHTML = `
    <section class="home-hero">
      <div class="home-hero__text">
        <span class="eyebrow">Klas ${esc(student.classCode || '')}</span>
        <h1>${groet}, <span class="grad">${esc(student.pseudonym)}</span></h1>
        <div class="home-stats">
          <a class="home-level" href="#/ik" aria-label="Level ${lv.level}. Bekijk je prestaties">
            ${levelRing(lv)}
            <div class="home-level__n"><small>Level</small><b>${lv.level}</b></div>
          </a>
          <div class="home-stats__list">
            <p class="home-stats__xp">Nog <b>${lv.to - student.xp} XP</b> tot level ${lv.level + 1}</p>
            <div class="stat-pills">
              <span class="stat-pill stat-pill--flame">${icon('flame', { size: 18 })}<b>${student.streakDays || 0}</b> ${student.streakDays === 1 ? 'dag' : 'dagen'}</span>
              <span class="stat-pill stat-pill--star">${icon('sparkles', { size: 18 })}<b>${stars}</b> sterren</span>
            </div>
          </div>
        </div>
      </div>
      <a class="home-hero__fig" href="#/kluis" aria-label="Pas je figuur aan">
        <span class="pedestal" aria-hidden="true"></span>
        ${avatarSVG(student.avatar, { size: 160 })}
        <span class="home-hero__edit">${icon('palette', { size: 16 })} Aanpassen</span>
      </a>
    </section>

    ${nowCard(student)}
    <section class="doel" hidden></section>
    ${inLes ? '' : `${moreGames(student)}<section class="dag" hidden></section>`}`;

  if (!inLes) toonDagmissies(root.querySelector('.dag'));

  // Klasdoel: samen sterren halen. Alleen het totaal van de klas, nooit wie wat heeft gedaan.
  const vak = root.querySelector('.doel');
  let vorig = '';
  const doel = async (st) => {
    const sleutel = JSON.stringify(st.goal);
    if (sleutel === vorig) return;
    vorig = sleutel; vak.hidden = !st.goal;
    if (!st.goal) return;
    const totaal = await (await getSync()).classStars().catch(() => null);
    if (totaal == null || sleutel !== vorig) { vak.hidden = true; return; }
    const { start, doel: eind, tekst } = st.goal;
    const samen = Math.max(0, totaal - start); const nodig = Math.max(1, eind - start); const klaar = samen >= nodig;
    vak.innerHTML = `<div class="doel__kop">${icon('users', { size: 22 })}<b>${klaar ? 'Klasdoel gehaald!' : `Samen naar ${nodig} sterren`}</b><span>${Math.min(samen, nodig)} van ${nodig}</span></div>
      <div class="doel__balk" role="progressbar" aria-valuemin="0" aria-valuemax="${nodig}" aria-valuenow="${Math.min(samen, nodig)}" aria-label="Klasdoel"><i style="width:${Math.min(100, (samen / nodig) * 100)}%"></i></div>
      ${tekst ? `<p>${klaar ? 'Verdiend: ' : 'Als het lukt: '}${esc(tekst)}</p>` : ''}`;
  };
  return onClassroomState(doel);
}
