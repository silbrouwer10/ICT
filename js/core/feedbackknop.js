// Kleine feedbackknop op iedere pagina, met een kort venster. De docent leest alles in beheer onder Feedback.
// Een lopend spel gaat even op pauze zolang het venster open is.
import { getSync } from './sync-adapter.js';
import { classroomState } from './classroom-live.js';
import { activeModule } from './module-loader.js';
import { currentStudent } from './session.js';
import { paginaNu, paginaNaam } from './paginanaam.js';
import { feedback } from './feedback.js';
import { icon } from './icons.js';
import { esc, guard } from './ui.js';

export const SOORTEN = [
  { id: 'idee', label: 'Ik heb een idee', kort: 'Idee', ic: 'lightbulb', kleur: '--c-amber', vraag: 'Wat zou jij toevoegen of veranderen?' },
  { id: 'kapot', label: 'Iets werkt niet', kort: 'Werkt niet', ic: 'bug', kleur: '--c-coral', vraag: 'Wat deed je, en wat ging er mis?' },
  { id: 'lastig', label: 'Ik snap iets niet', kort: 'Onduidelijk', ic: 'circle-question-mark', kleur: '--c-cyan', vraag: 'Wat is er onduidelijk?' },
  { id: 'leuk', label: 'Dit is goed', kort: 'Goed', ic: 'thumbs-up', kleur: '--c-volt', vraag: 'Wat vind je goed? Dan maken we daar meer van.' },
];
const FOUT = {
  te_kort: 'Schrijf nog iets meer, dan weten we wat je bedoelt.',
  te_veel: 'Er is nu al veel feedback verstuurd. Probeer het later nog een keer.',
  niet_beschikbaar: 'De feedbackknop staat nog niet aan. Vertel het nu even aan je docent.',
  mislukt: 'Versturen lukte niet. Je tekst staat er nog. Probeer het zo nog een keer.',
};
const apparaat = () => (!matchMedia('(pointer: coarse)').matches ? 'laptop' : Math.min(screen.width, screen.height) < 600 ? 'telefoon' : 'tablet');

export function startFeedbackknop({ docent = false } = {}) {
  let venster = null;
  const knop = document.createElement('button');
  knop.type = 'button'; knop.className = 'fb-knop'; knop.setAttribute('aria-haspopup', 'dialog');
  knop.title = 'Vertel wat er beter kan'; knop.innerHTML = `${icon('message-square-plus', { size: 20 })}<span>Feedback</span>`;
  (document.querySelector('.shell') || document.body).append(knop);
  knop.addEventListener('click', open);

  function sluit() {
    if (!venster) return;
    venster.remove(); venster = null;
    if (!classroomState().paused && !document.querySelector('.stel')) activeModule()?.resume?.();
    knop.focus({ preventScroll: true });
  }

  function open() {
    if (venster) return;
    const pagina = docent ? `beheer${location.hash ? `/${paginaNu()}` : ''}` : paginaNu();
    activeModule()?.pause?.();
    venster = document.createElement('div');
    venster.className = 'fb'; venster.setAttribute('role', 'dialog'); venster.setAttribute('aria-modal', 'true'); venster.setAttribute('aria-labelledby', 'fb-t');
    venster.innerHTML = `<form class="fb__k" novalidate>
      <div class="fb__kop"><h2 id="fb-t">Wat wil je vertellen?</h2><button type="button" class="btn btn--icon btn--ghost" data-act="dicht">${icon('x', { label: 'Sluiten' })}</button></div>
      <p class="fb__waar">Over: <b>${esc(paginaNaam(pagina))}</b></p>
      <div class="fb__soorten" role="radiogroup" aria-label="Soort feedback">${SOORTEN.map((s) => `
        <label class="fb__soort" style="--k:var(${s.kleur})"><input type="radio" name="soort" value="${s.id}"><span>${icon(s.ic, { size: 22 })}${s.label}</span></label>`).join('')}</div>
      <label class="fb__tekst"><span data-vraag>Vertel het in je eigen woorden</span><textarea class="field" name="tekst" rows="4" maxlength="500"></textarea></label>
      <p class="fb__let">${docent ? 'Typ geen namen van leerlingen.' : `Typ geen namen of andere gegevens over jezelf of iemand anders. ${currentStudent() ? 'Je docent ziet je schuilnaam erbij.' : 'Je bent niet ingelogd, dus we weten niet wie dit stuurt.'}`}</p>
      <p class="form-error" role="alert"></p>
      <div class="fb__acties"><button type="submit" class="btn btn--primary btn--lg">${icon('arrow-right', { size: 20 })} Versturen</button></div></form>`;
    document.body.append(venster);
    const form = venster.querySelector('form'); const fout = form.querySelector('.form-error'); const stuur = form.querySelector('[type=submit]');
    form.elements.soort[0].focus({ preventScroll: true });
    form.addEventListener('change', (e) => {
      if (e.target.name !== 'soort') return;
      fout.textContent = ''; form.querySelector('[data-vraag]').textContent = SOORTEN.find((s) => s.id === e.target.value).vraag;
    });
    form.querySelector('[data-act="dicht"]').addEventListener('click', sluit);
    // Naast het venster klikken sluit alleen als er nog niets getypt is.
    venster.addEventListener('pointerdown', (e) => { if (e.target === venster && !form.elements.tekst.value.trim()) sluit(); });
    venster.addEventListener('keydown', (e) => {
      e.stopPropagation(); // het spel eronder krijgt geen toetsen
      if (e.key === 'Escape') sluit();
      if (e.key !== 'Tab') return;
      const eerste = form.querySelector('[data-act="dicht"]');
      if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); stuur.focus(); }
      if (!e.shiftKey && document.activeElement === stuur) { e.preventDefault(); eerste.focus(); }
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    guard(stuur, async () => {
      const soort = form.elements.soort.value; const tekst = form.elements.tekst.value.trim();
      fout.textContent = !soort ? 'Kies eerst een van de vier knoppen.' : tekst.length < 3 ? FOUT.te_kort : '';
      if (fout.textContent) { (soort ? form.elements.tekst : form.elements.soort[0]).focus(); return; }
      const res = await (await getSync()).sendFeedback({ soort, tekst, pagina, apparaat: apparaat(), docent }).catch(() => ({ error: 'mislukt' }));
      if (!form.isConnected) return;
      if (res.error) { fout.textContent = docent && res.error === 'niet_beschikbaar' ? 'Voer eerst supabase/feedback.sql uit in Supabase.' : FOUT[res.error] || FOUT.mislukt; return; }
      sluit();
      feedback.coach(res.queued ? 'Geen verbinding. We versturen je feedback zodra je weer online bent.' : docent ? 'Opgeslagen bij Feedback.' : 'Dank je wel! Je docent leest dit en gebruikt het om de site beter te maken.', { type: 'goed' });
      dispatchEvent(new Event('ictassen:feedback'));
    });
  }
}
