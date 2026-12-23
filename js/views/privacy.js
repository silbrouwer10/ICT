// Leerlingvriendelijke privacy-uitleg (B1).
import { icon } from '../core/icons.js';

export function renderPrivacy(root) {
  const items = [
    ['user-round', 'Je echte naam staat nergens', 'Je logt in met een code van 3 cijfers. Daar hoort een schuilnaam bij. Alleen je docent weet welke schuilnaam bij jou hoort. Die lijst staat niet op internet.'],
    ['shield-check', 'We bewaren zo weinig mogelijk', 'Alleen je XP, munten, badges, je figuur en items, welke missies je deed en je exit-tickets. Geen e-mail, geen foto, geen telefoonnummer.'],
    ['x', 'Geen reclame en geen volgers', 'Er zitten geen advertenties of trackers op deze site. Niemand verdient geld aan jouw klikken.'],
    ['globe', 'Naar een andere site', 'Een web-missie opent een andere site in een nieuw tabblad. Die site heeft eigen regels. Je hebt er geen account nodig. Typ er nooit je naam, adres of wachtwoord. Je bewijs en alles uit het Maaklab blijft op je eigen apparaat.'],
    ['hand', 'Jouw mening telt, zonder naam', 'Doet je docent een live stelling? Dan komt er een stip op het bord zonder naam. Stopt de stelling, dan wissen we de antwoorden.'],
    ['lock', 'Je code is van jou', 'De code van 3 cijfers zorgt dat niemand per ongeluk op jouw naam klikt. Deel hem niet.'],
    ['volume-x', 'Geluid en video', 'In de les zet je docent geluid en video uit. Thuis kun je ze aanzetten met de Thuis-modus, als je docent dat toestaat.'],
  ];
  root.innerHTML = `
    <a class="back-link" href="#/">${icon('house', { size: 16 })} Terug</a>
    <section class="privacy">
      <span class="eyebrow">Privacy</span>
      <h1>Wat weet deze site over jou?</h1>
      <div class="privacy__list">${items.map(([ic, t, d]) => `
        <div class="privacy__item"><span class="card__icon">${icon(ic, { size: 22 })}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}
      </div>
    </section>`;
}
