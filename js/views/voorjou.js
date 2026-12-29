// Voor jou: kies je hobby's en wat je wilt leren. Daaronder staat meteen wat er voor jou is.
import { voorkeur, zetVoorkeur, hobbyKnoppen, wensKnoppen, wereldById, dingSVG, MAX } from '../core/voorkeur.js';
import { voorHobby, voorWens } from '../core/aanbod.js';
import { wensById } from '../data/leerwensen.js';
import { coverSVG } from '../core/covers.js';
import { feedback } from '../core/feedback.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const SOORT = { spel: ['Spel', 'gamepad-2'], maken: ['Maken', 'pencil'], missie: ['Missie', 'compass'], film: ['Film', 'play'] };

export function renderVoorJou(root, student) {
  let open = !voorkeur().hobbys.length && !voorkeur().wensen.length;
  const sterren = (key) => Math.max(0, ...(student.progress || []).filter((p) => p.moduleId === key).map((p) => p.stars || 0));
  const kaart = (x) => `<a class="vj-k" href="${x.link}"><span class="vj-k__c">${x.soort === 'film' ? `<i>${icon('play', { size: 30 })}</i>` : coverSVG(x.key)}</span><span class="vj-k__t"><small>${icon(SOORT[x.soort][1], { size: 14 })} ${SOORT[x.soort][0]}${sterren(x.key) ? `, ${sterren(x.key)} van 3 sterren` : ''}</small><b>${esc(x.titel)}</b></span></a>`;
  // Nieuw eerst, daarna wat je al deed. Van elke soort iets, zodat een rij niet alleen uit spellen bestaat.
  const mix = (lijst, n) => { const rij = [...lijst].sort((a, b) => (sterren(a.key) > 0) - (sterren(b.key) > 0)); const uit = []; const per = Object.keys(SOORT).map((s) => rij.filter((x) => x.soort === s)); while (uit.length < Math.min(n, rij.length)) per.forEach((l) => { if (l.length && uit.length < n) uit.push(l.shift()); }); return uit; };
  // Bij verwante hobby's laten we een item maar één keer zien.
  const teken = () => {
    const v = voorkeur(); const gezien = new Set(); const pak = (lijst, n) => { const uit = mix(lijst.filter((x) => !gezien.has(x.key)), n); uit.forEach((x) => gezien.add(x.key)); return uit; };
    const w = v.hobbys.map((id) => wereldById.get(id)); const namen = w.map((x) => x.label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' en $1');
    const eigen = w.length ? pak(voorHobby(w[0].id).eigen, 9) : [];
    root.innerHTML = `
      <header class="page-head"><h1>Voor jou</h1><p>Kies wat jij leuk vindt en wat je wilt leren. Wij zoeken de spellen, missies en makers erbij.</p></header>
      <section class="vj-kies"><div class="vj-kop"><div class="vj-mijn">${w.map((x) => `<span>${dingSVG(x.id, 34)} ${esc(x.label)}</span>`).join('')}${v.wensen.map((id) => `<span>${icon('target', { size: 18 })} ${esc(wensById.get(id).label)}</span>`).join('') || (w.length ? '' : '<b>Nog niets gekozen</b>')}</div>
        <button type="button" class="btn ${open ? 'btn--primary' : ''}" data-act="open" aria-expanded="${open}">${icon(open ? 'check' : 'pencil', { size: 18 })} ${open ? 'Klaar' : 'Aanpassen'}</button></div>
        ${open ? `<h2>Wat doe jij graag? <small>Kies er hooguit ${MAX}</small></h2><div class="hk-lijst">${hobbyKnoppen(v.hobbys)}</div><h2>Wat wil je leren? <small>Kies er hooguit ${MAX}</small></h2><div class="vj-wens">${wensKnoppen(v.wensen)}</div><p class="vj-priv">${icon('lock', { size: 16 })} Je keuze blijft op dit apparaat. Je docent ziet hem niet.</p>` : ''}</section>
      ${eigen.length ? `<h2 class="section-title">Helemaal over ${esc(namen)}</h2><p class="vj-uitleg">Deze spellen en makers gebruiken jouw hobby zelf.</p><div class="vj-rij">${eigen.map(kaart).join('')}</div>` : ''}
      ${v.wensen.map((id) => `<h2 class="section-title">${esc(wensById.get(id).label)}</h2><div class="vj-rij">${mix(voorWens(id), 6).map(kaart).join('')}</div>`).join('')}
      ${w.map((x) => { const l = pak(voorHobby(x.id).rest, 6); return l.length ? `<h2 class="section-title">Past bij ${esc(x.label.toLowerCase())}</h2><div class="vj-rij">${l.map(kaart).join('')}</div>` : ''; }).join('')}`;
  };
  const klik = (e) => {
    const b = e.target.closest('button'); if (!b) return; const { hobby, wens } = b.dataset;
    if (b.dataset.act === 'open') { open = !open; teken(); root.querySelector('[data-act="open"]').focus({ preventScroll: true }); return; }
    if (!hobby && !wens) return; const veld = hobby ? 'hobbys' : 'wensen'; const id = hobby || wens; const nu = voorkeur()[veld];
    if (!nu.includes(id) && nu.length >= MAX) { feedback.hint(`Je hebt er al ${MAX}. Zet er eerst een uit.`); return; }
    const y = scrollY; const hoog = root.querySelector('.vj-kies').offsetHeight; zetVoorkeur({ [veld]: nu.includes(id) ? nu.filter((x) => x !== id) : [...nu, id] }); teken();
    scrollTo({ top: y + root.querySelector('.vj-kies').offsetHeight - hoog, behavior: 'instant' }); root.querySelector(`[data-${hobby ? 'hobby' : 'wens'}="${id}"]`)?.focus({ preventScroll: true });
  };
  root.addEventListener('click', klik); teken();
  return () => root.removeEventListener('click', klik);
}
