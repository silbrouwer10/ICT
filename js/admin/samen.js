// Samen met de klas: live stelling op het bord en een gezamenlijk klasdoel.
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';

const KLAAR = [
  { vraag: 'Een AI mag mijn huiswerk nakijken', links: 'Echt niet', rechts: 'Graag' },
  { vraag: 'Een telefoon hoort in de kluis tijdens schooltijd', links: 'Oneens', rechts: 'Eens' },
  { vraag: 'Ik zou merken dat een filmpje nep is', links: 'Nooit', rechts: 'Altijd' },
  { vraag: 'Hoe goed kun jij uitleggen wat internet is?', links: 'Geen idee', rechts: 'Ik kan het voordoen' },
  { vraag: 'Mijn ouders mogen mijn wachtwoorden weten', links: 'Oneens', rechts: 'Eens' },
  { vraag: 'Hoe ging het vandaag met de les?', links: 'Lastig', rechts: 'Makkelijk' },
];

/** ctx: { scope(), state(), set(patch, melding), classes } uit live-control.js */
export function maakSamen(root, sync, toast, ctx) {
  root.innerHTML = `
    <section class="adm-card">
      <div class="adm-pause__head"><h2>Live stelling</h2><span class="adm-pill" data-p="stel" hidden>Loopt</span></div>
      <p class="adm-muted">Leerlingen schuiven hun mening. Op het bord zie je alleen stippen, geen namen. Stop je de stelling, dan worden de antwoorden gewist.</p>
      <div data-deel="maak">
        <select class="field" data-f="klaar" aria-label="Kies een voorbeeld"><option value="">Kies een voorbeeld of typ zelf</option>${KLAAR.map((k, i) => `<option value="${i}">${esc(k.vraag)}</option>`).join('')}</select>
        <input class="field" data-f="vraag" maxlength="140" placeholder="Jouw stelling" aria-label="Stelling">
        <div class="sam-uit"><input class="field" data-f="links" maxlength="30" value="Oneens" aria-label="Links"><input class="field" data-f="rechts" maxlength="30" value="Eens" aria-label="Rechts"></div>
        <button type="button" class="btn btn--primary" data-act="start">${icon('play', { size: 18 })} Start de stelling</button>
      </div>
      <div data-deel="loopt" hidden><b class="sam-vraag"></b><p class="adm-muted" data-n></p>
        <div class="adm-actions"><button type="button" class="btn btn--primary" data-act="bord">${icon('presentation', { size: 18 })} Toon op het bord</button><button type="button" class="btn" data-act="stop">Stop en wis</button></div></div>
    </section>
    <section class="adm-card">
      <h2>Klasdoel</h2>
      <p class="adm-muted">De hele klas spaart samen sterren. Iedereen ziet de balk op de startpagina. Er is geen ranglijst.</p>
      <p data-deel="kies" class="adm-note">Kies eerst bovenaan één klas.</p>
      <div data-deel="doel" hidden>
        <input class="field" data-f="beloning" maxlength="80" placeholder="Beloning, bijv. '15 minuten arcade op vrijdag'" aria-label="Beloning">
        <div class="adm-actions">${[25, 50, 100, 200].map((n) => `<button type="button" class="btn" data-doel="${n}">${n} sterren</button>`).join('')}</div>
      </div>
      <div data-deel="bezig" hidden><b data-stand></b><div class="doel__balk"><i></i></div><p class="adm-muted" data-bel></p><button type="button" class="btn btn--ghost" data-act="doelweg">Stop dit doel</button></div>
    </section>`;
  const $ = (s) => root.querySelector(s);
  let stemmen = []; let bord = null; let klok = null; let sterrenVoor = '';

  $('[data-f="klaar"]').addEventListener('change', (e) => { const k = KLAAR[e.target.value]; if (!k) return; for (const v of ['vraag', 'links', 'rechts']) $(`[data-f="${v}"]`).value = k[v]; });
  guard($('[data-act="start"]'), async () => {
    const vraag = $('[data-f="vraag"]').value.trim();
    if (vraag.length < 5) { toast('Typ eerst een stelling of kies een voorbeeld.'); $('[data-f="vraag"]').focus(); return; }
    await sync.clearVotes(ctx.scope()); stemmen = [];
    await ctx.set({ poll: { id: crypto.randomUUID(), vraag, links: $('[data-f="links"]').value.trim() || 'Oneens', rechts: $('[data-f="rechts"]').value.trim() || 'Eens' } }, 'De stelling staat op alle schermen.');
  });
  const stop = async () => { sluitBord(); await ctx.set({ poll: null }, 'Stelling gestopt. De antwoorden zijn gewist.'); await sync.clearVotes(ctx.scope()); };
  guard($('[data-act="stop"]'), stop);
  $('[data-act="bord"]').addEventListener('click', toonBord);

  // Stippen stapelen zich op waar meer leerlingen hetzelfde vinden.
  function stippen() {
    const hoog = new Map(); const kol = 34;
    return [...stemmen].sort((a, b) => a - b).map((w) => { const k = Math.min(kol - 1, Math.floor((w / 100) * kol)); const h = hoog.get(k) || 0; hoog.set(k, h + 1); return `<i style="left:${((k + 0.5) / kol) * 100}%; --h:${h}"></i>`; }).join('');
  }
  function toonBord() {
    sluitBord();
    bord = document.createElement('div'); bord.className = 'sam-bord'; bord.setAttribute('role', 'dialog'); bord.setAttribute('aria-modal', 'true');
    bord.innerHTML = `<button type="button" class="btn sam-bord__dicht">${icon('x', { size: 20 })} Sluit</button><h2></h2><p class="sam-bord__n" role="status"></p>
      <div class="sam-bord__veld"><div class="sam-bord__stippen"></div></div><div class="sam-bord__as"><span></span><span></span></div>
      <button type="button" class="btn btn--primary btn--lg" data-act="onthul"></button>`;
    bord.dataset.dicht = 'true'; // eerst verborgen, zodat niemand elkaar nadoet
    bord.querySelector('.sam-bord__dicht').addEventListener('click', sluitBord);
    bord.querySelector('[data-act="onthul"]').addEventListener('click', () => { bord.dataset.dicht = String(bord.dataset.dicht !== 'true'); verfBord(); });
    bord.addEventListener('keydown', (e) => { if (e.key === 'Escape') sluitBord(); });
    document.body.append(bord); verfBord(); bord.querySelector('[data-act="onthul"]').focus();
  }
  function verfBord() {
    const p = ctx.state().poll; if (!bord) return; if (!p) { sluitBord(); return; }
    bord.querySelector('h2').textContent = p.vraag;
    const [l, r] = bord.querySelectorAll('.sam-bord__as span'); l.textContent = p.links; r.textContent = p.rechts;
    bord.querySelector('.sam-bord__n').textContent = `${stemmen.length} ${stemmen.length === 1 ? 'antwoord' : 'antwoorden'}`;
    const dicht = bord.dataset.dicht === 'true';
    bord.querySelector('.sam-bord__stippen').innerHTML = dicht ? '' : stippen();
    bord.querySelector('[data-act="onthul"]').innerHTML = `${icon('eye', { size: 20 })} ${dicht ? 'Laat de stippen zien' : 'Verberg'}`;
  }
  function sluitBord() { bord?.remove(); bord = null; }

  root.querySelectorAll('[data-doel]').forEach((b) => guard(b, async () => {
    const start = await sync.classStarsFor(ctx.scope()); sterrenVoor = '';
    await ctx.set({ goal: { start, doel: start + Number(b.dataset.doel), tekst: $('[data-f="beloning"]').value.trim() } }, 'Het klasdoel staat aan.');
  }));
  guard($('[data-act="doelweg"]'), () => ctx.set({ goal: null }, 'Klasdoel gestopt.'));

  async function haal() {
    const p = ctx.state().poll;
    if (p) { const s = await sync.pollVotes(ctx.scope(), p.id).catch(() => stemmen); if (s.join() !== stemmen.join()) { stemmen = s; verfBord(); } $('[data-n]').textContent = `${stemmen.length} ${stemmen.length === 1 ? 'antwoord' : 'antwoorden'} binnen`; }
  }
  async function verf() {
    const { poll, goal } = ctx.state(); const klas = ctx.scope();
    $('[data-p="stel"]').hidden = !poll; $('[data-deel="maak"]').hidden = Boolean(poll); $('[data-deel="loopt"]').hidden = !poll;
    $('.sam-vraag').textContent = poll?.vraag || ''; if (!poll) sluitBord(); else haal();
    $('[data-deel="kies"]').hidden = Boolean(klas); $('[data-deel="doel"]').hidden = !klas || Boolean(goal); $('[data-deel="bezig"]').hidden = !klas || !goal;
    if (klas && goal && sterrenVoor !== klas + goal.doel) {
      sterrenVoor = klas + goal.doel; const nu = await sync.classStarsFor(klas).catch(() => null); if (nu == null) return;
      const nodig = goal.doel - goal.start; const samen = Math.min(nodig, Math.max(0, nu - goal.start));
      $('[data-stand]').textContent = samen >= nodig ? `Gehaald: ${nodig} sterren` : `${samen} van ${nodig} sterren`;
      $('.doel__balk i').style.width = `${(samen / nodig) * 100}%`; $('[data-bel]').textContent = goal.tekst ? `Beloning: ${goal.tekst}` : '';
    }
  }
  let n = 0;
  klok = setInterval(() => { if (document.hidden || !root.isConnected) return; haal(); if (++n % 8 === 0) { sterrenVoor = ''; verf(); } }, 2000);
  return { verf, stop() { clearInterval(klok); sluitBord(); } };
}
