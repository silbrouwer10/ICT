// Live stelling van de docent. Komt als kaart in beeld, waar de leerling ook is. Een lopend spel gaat
// even op pauze. Op het bord staat alleen een stip, geen naam.
import { getSync } from './sync-adapter.js';
import { onClassroomState, classroomState } from './classroom-live.js';
import { currentStudent, onStudent } from './session.js';
import { activeModule } from './module-loader.js';
import { store } from './store.js';
import { feedback } from './feedback.js';
import { icon } from './icons.js';
import { esc, guard } from './ui.js';

export function startStelling() {
  let open = null; let kaart = null; let pil = null;
  const sleutel = () => `stelling:${currentStudent()?.id}`;
  const sluit = () => { if (kaart) { kaart.remove(); kaart = null; if (!classroomState().paused) activeModule()?.resume?.(); } pil?.remove(); pil = null; };

  function toonPil(poll) {
    sluit();
    pil = Object.assign(document.createElement('button'), { type: 'button', className: 'stel-pil' });
    pil.innerHTML = `${icon('hand', { size: 20 })} Stelling van je docent`;
    pil.addEventListener('click', () => toon(poll)); document.body.append(pil);
  }

  function toon(poll) {
    sluit();
    activeModule()?.pause?.();
    kaart = document.createElement('div');
    kaart.className = 'stel'; kaart.setAttribute('role', 'dialog'); kaart.setAttribute('aria-modal', 'true'); kaart.setAttribute('aria-labelledby', 'stel-t');
    kaart.innerHTML = `<div class="stel__k"><span class="eyebrow">Wat vind jij?</span><h2 id="stel-t">${esc(poll.vraag)}</h2>
      <input type="range" min="0" max="100" value="50" aria-label="Jouw mening, van ${esc(poll.links)} naar ${esc(poll.rechts)}">
      <div class="stel__uit"><span>${esc(poll.links)}</span><span>${esc(poll.rechts)}</span></div>
      <p>Op het bord komt een stip, zonder je naam.</p>
      <div class="stel__k-acties"><button type="button" class="btn btn--ghost" data-act="later">Straks</button><button type="button" class="btn btn--primary btn--lg" data-act="stuur">${icon('check', { size: 20 })} Dit vind ik</button></div></div>`;
    document.body.append(kaart);
    const r = kaart.querySelector('input'); r.focus({ preventScroll: true });
    kaart.querySelector('[data-act="later"]').addEventListener('click', () => toonPil(poll));
    kaart.addEventListener('keydown', (e) => {
      e.stopPropagation(); // het spel eronder krijgt geen toetsen
      if (e.key === 'Escape') toonPil(poll);
      if (e.key === 'Tab') { const f = [...kaart.querySelectorAll('input,button')]; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    guard(kaart.querySelector('[data-act="stuur"]'), async () => {
      const res = await (await getSync()).vote({ pollId: poll.id, value: Number(r.value) }).catch(() => null);
      if (!res) { feedback.coach('Geen verbinding. Probeer het zo nog een keer.', { type: 'fout' }); return; }
      store.set(sleutel(), poll.id); sluit();
      feedback.coach(res.error ? 'De stelling is al gesloten.' : 'Je stip staat op het bord.', { type: res.error ? 'info' : 'goed' });
    });
  }

  const kijk = () => {
    const poll = currentStudent() ? classroomState().poll : null;
    if (!poll) { open = null; sluit(); return; }
    if (poll.id === open) return;
    open = poll.id;
    if (store.get(sleutel()) !== poll.id) toon(poll);
  };
  onClassroomState(kijk); onStudent(kijk);
}
