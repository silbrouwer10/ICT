// Leerlingvriendelijke privacy-uitleg (B1).
import { icon } from '../core/icons.js';
import { esc, guard, download } from '../core/ui.js';
import { getSync } from '../core/sync-adapter.js';
import { currentStudent } from '../core/session.js';
import { paginaNaam } from '../core/paginanaam.js';

export function renderPrivacy(root) {
  const items = [
    ['user-round', 'Je echte naam staat nergens', 'Je logt in met een code en twee plaatjes. Daar hoort een schuilnaam bij. Alleen je docent weet welke schuilnaam bij jou hoort. Die lijst staat niet op internet.'],
    ['shield-check', 'We bewaren zo weinig mogelijk', 'Alleen je XP, munten, badges, je figuur en items, welke missies je deed en je exit-tickets. Geen e-mail, geen foto, geen telefoonnummer. Hieronder kun je alles zelf bekijken.'],
    ['x', 'Geen reclame en geen volgers', 'Er zitten geen advertenties of trackers op deze site. Niemand verdient geld aan jouw klikken.'],
    ['globe', 'Naar een andere site', 'Een web-missie opent een andere site in een nieuw tabblad. Die site heeft eigen regels. Je hebt er geen account nodig. Typ er nooit je naam, adres of wachtwoord. Je bewijs en alles uit het Maaklab blijft op je eigen apparaat. Je keuzes bij Voor jou ook.'],
    ['hand', 'Jouw mening telt, zonder naam', 'Doet je docent een live stelling? Dan komt er een stip op het bord zonder naam. Stopt de stelling, dan wissen we de antwoorden.'],
    ['eye', 'Meekijken in de les', 'Je docent kan in de les zien bij welke stap of welk spel je bent. Dan staat bovenin de knop Hulp vragen. Je docent ziet niet wat je typt en niet wat je op andere sites doet. Na de les wissen we het.'],
    ['message-square-plus', 'Feedback over de site', 'Stuur je feedback, dan ziet je docent je tekst, je schuilnaam en op welke pagina je was. Typ er geen namen in. Een e-mailadres of telefoonnummer halen we eruit. Na een jaar wissen we je feedback.'],
    ['gamepad-2', 'Samen spelen', 'In een duel ziet de ander alleen je schuilnaam en je figuur. Je kunt elkaar geen berichten sturen. Na een dag wissen we de uitslag.'],
    ['lock', 'Je code en plaatjes zijn van jou', 'Daarmee kom je bij jouw spullen. Laat je kaartje aan niemand zien. Kaartje kwijt? Vraag je docent om een nieuw.'],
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
      ${currentStudent() ? `
      <div class="mijn-data">
        <h2>Alles wat we van jou bewaren</h2>
        <p>Je hebt het recht om dit te zien. Klopt er iets niet of wil je dat iets weggaat? Vraag het je docent.</p>
        <div class="mijn-data__rij">
          <button type="button" class="btn btn--primary" data-act="toon">${icon('eye', { size: 18 })} Laat zien</button>
          <button type="button" class="btn" data-act="bewaar" hidden>${icon('download', { size: 18 })} Download als bestand</button>
        </div>
        <div data-uit aria-live="polite"></div>
      </div>` : ''}
    </section>`;
  const knop = root.querySelector('[data-act="toon"]');
  if (!knop) return;
  const uit = root.querySelector('[data-uit]'); const bewaar = root.querySelector('[data-act="bewaar"]');
  let data = null;
  guard(knop, async () => {
    try { data = await (await getSync()).myData(); } catch { uit.innerHTML = '<p>Dat lukt nu niet. Probeer het later nog een keer.</p>'; return; }
    const vakjes = [['Schuilnaam', data.schuilnaam], ['Klas', data.klas], ['XP', data.xp], ['Munten', data.munten], ['Laatst actief', data.laatst_actief || 'vandaag'], ['Badges', data.badges.length], ['Items in je kluis', data.items.length], ['Spellen en missies', data.spellen.length], ['Lessen', data.lessen.length], ['Ingelogd op', `${data.ingelogde_apparaten} ${data.ingelogde_apparaten === 1 ? 'apparaat' : 'apparaten'}`]];
    uit.innerHTML = `<dl>${vakjes.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <h3 class="section-title">Je exit-tickets</h3>
      ${data.exit_tickets.length ? `<ul>${data.exit_tickets.map((t) => `<li>Les ${Number(String(t.les).replace(/\D/g, ''))}: gevoel ${esc(t.gevoel)} van 5.${t.geleerd ? ` Geleerd: ${esc(t.geleerd)}.` : ''}${t.vraag ? ` Jouw vraag: ${esc(t.vraag)}` : ''}</li>`).join('')}</ul>` : '<p>Nog geen.</p>'}
      ${data.feedback?.length ? `<h3 class="section-title">Je feedback</h3><ul>${data.feedback.map((x) => `<li>${esc(paginaNaam(x.pagina))}: ${esc(x.tekst)}</li>`).join('')}</ul>` : ''}
      <p>In het bestand staat ook elke score apart.</p>`;
    bewaar.hidden = false;
  });
  bewaar.addEventListener('click', () => { if (data) download('mijn-gegevens-ictassen.json', JSON.stringify(data, null, 2), 'application/json'); });
}
