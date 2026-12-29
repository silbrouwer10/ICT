// De gedeelde kop van Spellen, Duel en Arcade: drie manieren om te spelen op één plek in het menu.
import { icon } from '../core/icons.js';
import { arcadeFreeNow } from '../core/sync-adapter.js';
import { classroomState } from '../core/classroom-live.js';

const KEUZES = [
  { id: 'spellen', label: 'Alle spellen', ic: 'gamepad-2' },
  { id: 'duel', label: 'Duel', ic: 'users' },
  { id: 'arcade', label: 'Arcade', ic: 'joystick' },
];

export const spelKop = (nu, uitleg) => `
  <header class="page-head">
    <h1>Spellen</h1>
    <nav class="keuze" aria-label="Soort spel">${KEUZES.map((k) => `<a href="#/${k.id}" ${k.id === nu ? 'aria-current="page"' : ''}>${icon(k.ic, { size: 18 })} ${k.label}${k.id === 'arcade' && arcadeFreeNow(classroomState()) ? ' <em>gratis</em>' : ''}</a>`).join('')}</nav>
    ${uitleg ? `<p>${uitleg}</p>` : ''}
  </header>`;
