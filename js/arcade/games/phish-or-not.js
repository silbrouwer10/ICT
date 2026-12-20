// Phish or Not: berichten komen razendsnel binnen. Veeg naar rechts (echt) of links (nep),
// of gebruik de pijltjestoetsen. Fout? Dan zie je meteen waarom. Elke ronde is anders:
// de berichten worden uit bouwstenen samengesteld.
// Leerdoel: phishing herkennen aan haast, rare afzenders, codes en te-mooi-om-waar-te-zijn.

import { loop, clock, pick, shuffle, RONDE_SECONDEN } from '../engine.js';

// Nep: [kanaal, afzender, tekst, waarom]
const NEP = [
  ['Sms', '+44 7700 900123', 'Je pakket wacht. Betaal binnen 12 uur €1,99 via pakket-bezorg.info', 'Buitenlands nummer, haast en een rare link.'],
  ['WhatsApp', 'Onbekend nummer', 'Hoi mam, nieuw nummer! Kun je snel €350 overmaken? Niet bellen.', 'Vriend-in-nood-truc: nieuw nummer, haast, geld en niet bellen.'],
  ['Mail', 'support@s0mtoday-login.com', 'Je account wordt vandaag geblokkeerd. Log hier opnieuw in.', 'Een nul in plaats van een o, en dreigen met blokkeren.'],
  ['DM', 'pixel_legends_official_gift', 'Jij wint 10.000 GemCoins! Stuur je wachtwoord om ze te claimen.', 'Een echt bedrijf vraagt nooit je wachtwoord.'],
  ['Sms', 'Je Bank', 'Ongebruikelijke betaling. Bevestig binnen 1 uur via bank-veilig.co', 'Banken sturen nooit links per sms. Haast en een rare link.'],
  ['Mail', 'prijzen@giveaway-iphone.win', 'GEFELICITEERD!! Je hebt een iPhone gewonnen. Klik snel!', 'Te mooi om waar te zijn, en een vreemd adres.'],
  ['WhatsApp', 'Onbekend nummer', 'Ik stuurde per ongeluk een code naar jou. Kun je die doorsturen?', 'Een code doorsturen = je account weggeven.'],
  ['DM', 'teamsupport_insta_help', 'Je account wordt verwijderd wegens auteursrecht. Vul je gegevens in.', 'Dreiging en een nep-supportaccount.'],
  ['Mail', 'beheer@micr0soft-security.net', 'Beste klant, uw wachtwoord verloopt. Verifieer nu.', 'Beste klant, een nul in Microsoft en haast.'],
  ['Sms', '+31 6 87654321', 'Gratis 5000 V-Bucks! Alleen vandaag: v-bucks-free.gift', 'Gratis V-Bucks bestaan niet.'],
  ['Mail', 'no-reply@pakketdienst-retour.org', 'Douanekosten openstaand. Betaal €2,50 of je pakket wordt vernietigd.', 'Klein bedrag, dreiging en een onbekend adres.'],
  ['DM', 'spotify.premium.free', 'Gratis Premium voor altijd! Log in met je account via deze link.', 'Te mooi om waar te zijn. Een nep-inlogpagina.'],
];
// Echt: [kanaal, afzender, tekst, waarom]
const ECHT = [
  ['Teams', 'Je mentor', 'Morgen vallen het 3e en 4e uur uit. Kijk in Somtoday.', 'Bekende afzender, geen link, geen haast, geen geld.'],
  ['WhatsApp', 'Sanne (voetbal)', 'Training gaat door! Neem een bidon mee.', 'Je kent haar en ze vraagt niets.'],
  ['Mail', 'Je docent ICT', 'Vergeet niet je exit-ticket in te vullen aan het eind van de les.', 'Gewone schoolmail zonder link of verzoek om gegevens.'],
  ['Sms', 'Tandarts', 'Herinnering: je afspraak is dinsdag om 15:30.', 'Een gewone herinnering. Niets aanklikken, niets betalen.'],
  ['WhatsApp', 'Opa', 'Gefeliciteerd met je rapport! Zaterdag taart?', 'Bekend nummer, gewone toon.'],
  ['Teams', 'Je klas', 'Wie heeft de opdracht voor biologie al af?', 'Klasgenoten in de schoolomgeving, geen verzoek om gegevens.'],
  ['Mail', 'De bibliotheek', 'Je boek moet over 3 dagen terug. Verlengen kan aan de balie.', 'Je kunt het zelf controleren, zonder link.'],
  ['Sms', 'Je eigen code', 'Je inlogcode is 482913. Deel deze code met niemand.', 'Dit stuurt een dienst als jij zelf inlogt. Gewoon niet delen.'],
  ['WhatsApp', 'Mam', 'Ben om 6 uur thuis. Wil jij de pasta opzetten?', 'Bekend nummer, geen geld, geen haast.'],
  ['Teams', 'Gym-docent', 'Vrijdag gym buiten. Neem sportschoenen mee.', 'Gewoon schoolbericht.'],
];

export default {
  id: 'phish-or-not',
  titel: 'Phish or Not',
  tagline: 'Echt of nep? Je hebt maar een seconde.',
  ic: 'fish',
  kleur: '--c-cyan',
  leerdoel: 'Phishing herkennen',
  uitleg: 'Veeg een bericht naar rechts als het echt is en naar links als het nep is. Pijltjes en de knoppen werken ook. Let op haast, rare afzenders, codes en dingen die te mooi zijn.',

  create(stage, { audio, onEnd }) {
    const time = clock(RONDE_SECONDEN);
    const deck = [];
    let score = 0; let combo = 1; let goed = 0; let fout = 0; let ended = false; let busy = false; let card = null;
    const lastig = [];
    stage.innerHTML = `
      <div class="ag-hud">
        <span class="ag-hud__score"><small>Score</small><b data-h="score">0</b></span>
        <span class="ag-hud__combo" data-h="combo"></span>
        <span class="ag-hud__lives" data-h="acc"></span>
        <span class="ag-hud__time"><i data-h="bar"></i><b data-h="time">60</b></span>
      </div>
      <div class="pn">
        <div class="pn-zone pn-zone--nep">Nep</div>
        <div class="pn-deck" data-h="deck"></div>
        <div class="pn-zone pn-zone--echt">Echt</div>
        <p class="pn-why" data-h="why" aria-live="polite"></p>
        <div class="pn-btns">
          <button type="button" class="btn btn--lg pn-btn pn-btn--nep" data-v="nep">Nep</button>
          <button type="button" class="btn btn--lg pn-btn pn-btn--echt" data-v="echt">Echt</button>
        </div>
      </div>`;
    const $ = (k) => stage.querySelector(`[data-h="${k}"]`);
    const refill = () => deck.push(...shuffle([...NEP.map((m) => ({ m, nep: true })), ...ECHT.map((m) => ({ m, nep: false }))]));
    const paint = () => {
      $('score').textContent = score;
      $('combo').textContent = combo > 1 ? `x${combo}` : '';
      $('combo').classList.toggle('on', combo > 1);
      $('acc').textContent = goed + fout ? `${Math.round((goed / (goed + fout)) * 100)}% goed` : '';
    };
    const next = () => {
      if (!deck.length) refill();
      const c = deck.shift();
      const [kanaal, van, tekst] = c.m;
      const el = document.createElement('article');
      el.className = 'pn-card pn-card--in';
      el.innerHTML = `<header><span class="pn-card__kanaal">${kanaal}</span><b>${van}</b></header><p>${tekst}</p>`;
      $('deck').replaceChildren(el);
      card = { ...c, el };
      drag(el);
    };
    const answer = (nepGekozen) => {
      if (!game.running || busy || !card) return;
      busy = true;
      const ok = nepGekozen === card.nep;
      const el = card.el;
      el.classList.add(nepGekozen ? 'fly-left' : 'fly-right');
      if (ok) {
        goed++; score += 10 * combo; combo = Math.min(5, combo + 1); audio.play('goed');
        $('why').textContent = ''; $('why').className = 'pn-why';
        setTimeout(() => { busy = false; if (!ended) next(); }, 180);
      } else {
        fout++; combo = 1; audio.play('fout'); lastig.push(card.m[3]);
        $('why').textContent = `${card.nep ? 'Nep' : 'Echt'}: ${card.m[3]}`; $('why').className = 'pn-why is-on';
        setTimeout(() => { busy = false; if (!ended) next(); }, 1300);
      }
      paint();
    };
    function drag(el) {
      let x0 = null; let dx = 0;
      el.addEventListener('pointerdown', (e) => { if (!game.running) return; x0 = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); el.classList.add('dragging'); });
      el.addEventListener('pointermove', (e) => {
        if (x0 == null) return; dx = e.clientX - x0;
        el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        stage.querySelector('.pn').dataset.lean = dx > 40 ? 'echt' : dx < -40 ? 'nep' : '';
      });
      const up = () => {
        if (x0 == null) return; x0 = null; el.classList.remove('dragging'); stage.querySelector('.pn').dataset.lean = '';
        if (Math.abs(dx) > 90) { el.style.transform = ''; answer(dx < 0); } else el.style.transform = '';
      };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); answer(true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); answer(false); }
    };
    addEventListener('keydown', onKey);
    stage.querySelectorAll('.pn-btn').forEach((b) => b.addEventListener('click', () => answer(b.dataset.v === 'nep')));

    const end = () => {
      if (ended) return; ended = true; game.stop();
      onEnd({
        score,
        regels: [`${goed} goed beoordeeld`, `${fout} keer mis`, goed + fout ? `${Math.round((goed / (goed + fout)) * 100)} procent goed` : 'Nog geen berichten beoordeeld'],
        tips: lastig.length ? [...new Set(lastig)].slice(0, 2) : ['Foutloos. Let in het echt op dezelfde signalen: haast, rare afzender, codes en gratis dingen.'],
      });
    };
    const game = loop((dt) => {
      const left = time.tick(dt);
      $('time').textContent = Math.ceil(left); $('bar').style.transform = `scaleX(${time.frac})`;
      if (left <= 0) end();
    });
    refill(); next(); paint();
    return {
      start: () => game.start(),
      pause: () => game.stop(),
      resume: () => { if (!ended) game.start(); },
      destroy: () => { game.stop(); removeEventListener('keydown', onKey); },
    };
  },
};
