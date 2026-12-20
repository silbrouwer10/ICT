// Start: het eerste scherm na inloggen. Eén duidelijke volgende stap, je figuur, je level en drie grote tegels.
// Doel: een leerling van 12 weet binnen 3 seconden wat hij of zij nu kan doen.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { LESSEN } from '../data/lessen/index.js';
import { ITEMS, LOOTBOX_PRIJS, isUnlocked } from '../core/catalog.js';
import { avatarSVG } from '../core/avatar.js';
import { coverSVG } from '../core/covers.js';
import { levelInfo, BADGES } from '../core/xp.js';
import { classroomState } from '../core/classroom-live.js';
import { arcadeAccess } from '../arcade/gate.js';
import { hasChosenStyle, STIJL } from '../core/style.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const playable = () => MODULES.filter((m) => m.status !== 'gepland');

/** Welke game is "de volgende stap"? Eerst iets wat je al speelde maar nog niet af is, anders de eerste game. */
export function nextGame(student) {
  const prog = student.progress || [];
  for (const m of playable()) {
    const levels = NIVEAUS.filter((n) => m.niveaus.includes(n.id) && n.id !== 'eindeloos');
    const played = prog.some((p) => p.moduleId === m.id);
    const next = levels.find((n) => !prog.some((p) => p.moduleId === m.id && p.level === n.id && p.stars > 0));
    if (played && next) return { m, level: next, verder: true };
  }
  const fresh = playable().find((m) => !prog.some((p) => p.moduleId === m.id));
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
  if (st.activeLesson) {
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
    <a class="now" href="#/module/${m.id}?niveau=${level.id}">
      <div class="now__cover">${coverSVG(m.id)}</div>
      <div class="now__text">
        <span class="eyebrow">${alles ? 'Alles gehaald. Hoe ver kom je?' : verder ? 'Ga verder waar je was' : 'Begin hier'}</span>
        <h2>${esc(m.titel)}</h2>
        <p>${esc(m.pitch)}</p>
      </div>
      <span class="btn btn--primary btn--lg now__go">${icon('gamepad-2', { size: 20 })} Speel ${esc(level.label)}</span>
    </a>`;
}

function arcadeTile(student) {
  const a = arcadeAccess(classroomState(), student);
  const sub = !a.open ? 'Gaat open als je de les en je exit-ticket af hebt.'
    : a.free ? 'Speeltijd! Nu gratis spelen.' : `Korte minigames. Een rondje kost ${a.price} munten.`;
  return `
      <a class="tile tile--arcade ${a.free ? 'is-ready' : ''} ${a.open ? '' : 'is-locked'}" href="#/arcade">
        <span class="tile__icon">${icon(a.open ? 'joystick' : 'lock', { size: 28 })}</span>
        <b>Arcade</b><small>${sub}</small>
        ${a.free ? '<span class="tile__ping" aria-hidden="true"></span>' : ''}
      </a>`;
}

export function renderHome(root, student) {
  const lv = levelInfo(student.xp);
  const owner = { level: lv.level, inventory: student.inventory || [] };
  const owned = ITEMS.filter((i) => isUnlocked(i, owner)).length;
  const badges = (student.badges || []).filter((b) => BADGES[b]);
  const stars = (student.progress || []).reduce((s, p) => s + (p.stars || 0), 0);
  const coins = student.coins || 0;
  const boxReady = coins >= LOOTBOX_PRIJS;
  const hour = new Date().getHours();
  const groet = hour < 12 ? 'Goedemorgen' : hour < 18 ? 'Hoi' : 'Goedenavond';

  root.innerHTML = `
    <section class="home-hero">
      <div class="home-hero__text">
        <span class="eyebrow">Klas ${esc(student.classCode || '')}</span>
        <h1>${groet}, <span class="grad">${esc(student.pseudonym)}</span></h1>
        <div class="home-stats">
          <div class="home-level" title="Level ${lv.level}">
            ${levelRing(lv)}
            <div class="home-level__n"><small>Level</small><b>${lv.level}</b></div>
          </div>
          <div class="home-stats__list">
            <p class="home-stats__xp">Nog <b>${lv.to - student.xp} XP</b> tot level ${lv.level + 1}</p>
            <div class="stat-pills">
              <span class="stat-pill stat-pill--flame">${icon('flame', { size: 18 })}<b>${student.streakDays || 0}</b> ${student.streakDays === 1 ? 'dag' : 'dagen'}</span>
              <span class="stat-pill stat-pill--coin">${icon('coins', { size: 18 })}<b data-count="${coins}">${coins}</b> munten</span>
              <span class="stat-pill stat-pill--star">${icon('sparkles', { size: 18 })}<b>${stars}</b> sterren</span>
            </div>
          </div>
        </div>
      </div>
      <a class="home-hero__fig" href="#/kluis" aria-label="Naar je kluis">
        <span class="pedestal" aria-hidden="true"></span>
        ${avatarSVG(student.avatar, { size: 220 })}
        <span class="home-hero__edit">${icon('palette', { size: 16 })} Aanpassen</span>
      </a>
    </section>

    ${nowCard(student)}
    ${hasChosenStyle(student.id) ? '' : `
    <a class="style-nudge" href="#/stijl">
      <span class="style-nudge__dots" aria-hidden="true">${STIJL.kleur.slice(0, 5).map((k) => `<i style="background:${k.kleuren[0]}"></i>`).join('')}</span>
      <span><b>Maak het van jou</b><small>Kies je eigen kleuren, patroon en letters.</small></span>
      <span class="btn">${icon('palette', { size: 18 })} Mijn stijl</span>
    </a>`}

    <section class="tiles">
      <a class="tile tile--games" href="#/spellen">
        <span class="tile__icon">${icon('gamepad-2', { size: 28 })}</span>
        <b>Spellen</b><small>${playable().length === 1 ? '1 spel staat klaar' : `${playable().length} spellen staan klaar`}. Er komen er meer.</small>
      </a>
      ${arcadeTile(student)}
      <a class="tile tile--kluis ${boxReady ? 'is-ready' : ''}" href="${boxReady ? '#/lootbox' : '#/kluis'}">
        <span class="tile__icon">${icon(boxReady ? 'gift' : 'palette', { size: 28 })}</span>
        <b>${boxReady ? 'Lootbox klaar!' : 'Kluis'}</b>
        <small>${boxReady ? `Je hebt ${coins} munten. Open er een.` : `${owned} van ${ITEMS.length} items. Lootbox bij ${LOOTBOX_PRIJS} munten.`}</small>
        ${boxReady ? '<span class="tile__ping" aria-hidden="true"></span>' : ''}
      </a>
      <a class="tile tile--ik" href="#/ik">
        <span class="tile__icon">${icon('trophy', { size: 28 })}</span>
        <b>Prestaties</b><small>${badges.length} van ${Object.keys(BADGES).length} badges</small>
      </a>
    </section>`;

  // Munten tellen op als het scherm verschijnt: klein feestje bij elke keer kijken.
  const el = root.querySelector('[data-count]');
  if (el && coins > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / 900);
      el.textContent = Math.round(coins * (1 - (1 - t) ** 3));
      if (t < 1 && el.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
