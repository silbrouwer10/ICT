"""Lessen 15 t/m 30: periode 3 (media, data en AI) en periode 4 (maken en de wereld van morgen).

Dit bestand draait niet los. tools/lessen-bron.py laadt het en geeft les(), bakjes(), uitleg() enzovoort mee.
Elke les eindigt met `extra`: uitdagingen voor wie snel klaar is of meer wil.
"""
P3 = 'Periode 3 · Media, data en AI'
P4 = 'Periode 4 · Maken en de wereld van morgen'
LESSEN = []


def voeg(nr, titel, periode, kleur, leerdoelen, doelen, stappen, leerkeuzes, extra):
    l = les(nr, titel, periode, kleur, leerdoelen, doelen, stappen, leerkeuzes)
    l['extra'] = [{'titel': t, 'tekst': x, 'naar': n} for t, x, n in extra]
    LESSEN.append(l)


# =========================================================================== PERIODE 3
voeg(15, 'Wie kiest jouw filmpjes?', P3, '--c-cyan', ['21B-4', '21B-5', '23B-2'],
    ['uitleggen hoe een feed kiest wat ik zie', 'vertellen wat een filterbubbel is', 'iets doen waardoor mijn feed verandert'],
    [
        bakjes('Opwarmen: wat verraadt jou?', 'Een app kijkt mee met wat je doet. Wat is een sterk signaal voor het algoritme en wat zegt weinig?',
            ['Sterk signaal', 'Zegt weinig'],
            [
                ('Je kijkt een filmpje drie keer achter elkaar', 0, 'Kijktijd is vaak het sterkste signaal. Je hoeft niet eens op een hartje te klikken.'),
                ('Je veegt na één seconde door', 0, 'Ook dat is een signaal. De app leert wat jou niet boeit.'),
                ('Je stuurt een filmpje door naar een vriend', 0, 'Delen kost moeite. Dus denkt de app dat je het echt goed vond.'),
                ('Je zet je telefoon in een ander hoesje', 1, 'Daar merkt een app niets van.'),
                ('Je zoekt op "schildpad verzorgen"', 0, 'Je vertelt precies wat je wilt weten. Verwacht dus schildpadden.'),
                ('Je praat met iemand in de gang', 1, 'Een feed kijkt vooral naar wat je in de app doet. Dat is al genoeg om je te leren kennen.'),
            ], afsluiter='Je hoeft niets in te vullen. Kijken is al antwoord geven.'),
        uitleg('Het algoritme is een gok', [
            ('Een feed is een voorspelling', 'De app heeft miljoenen filmpjes en jij hebt één scherm. Een algoritme voorspelt bij elk filmpje: hoe lang blijft deze persoon kijken? De hoogste voorspelling komt bovenaan.'),
            ('De filterbubbel', 'Kijk je veel van hetzelfde, dan krijg je meer van hetzelfde. Andere meningen en onderwerpen verdwijnen langzaam. Je merkt het niet, want wat je niet ziet, mis je niet.'),
            ('Waarom doen apps dit?', 'Hoe langer je kijkt, hoe meer advertenties je ziet. Zo verdient de app geld. Het algoritme zoekt dus niet wat goed voor je is, maar wat je vasthoudt.'),
        ]),
        module('Nu ben jij het algoritme', 'feed-fabriek', 'starter', 'Stel de feed af. Let op wat er met de tevredenheid en met de bubbel gebeurt als je alleen op kijktijd stuurt.'),
        koppel('Knoppen van een feed', [
            ('Kijktijd', 'Hoeveel seconden je bij een filmpje blijft.'),
            ('Filterbubbel', 'Je ziet bijna alleen nog dingen die lijken op wat je al keek.'),
            ('Aanbeveling', 'Een filmpje dat de app voor jou voorspelt.'),
            ('Niet geïnteresseerd', 'De knop waarmee je de app zelf bijstuurt.'),
            ('Advertentie', 'Hiermee verdient een gratis app zijn geld.'),
        ]),
        doe('Schud je feed door elkaar', 'Verander thuis of in de pauze je eigen feed. Bedenk nu alvast je plan.', [
            'Ik heb één onderwerp gekozen dat ik nooit zie, maar wel leuk zou vinden.',
            'Ik weet waar de knop Niet geïnteresseerd zit in de app die ik het meest gebruik. (Vaak: lang drukken of drie puntjes.)',
            'Ik heb opgezocht hoe je in die app je kijkgeschiedenis wist.',
            'Ik heb opgeschreven wat ik denk dat er na drie dagen verandert.',
        ], tip='Gebruik je geen sociale media? Doe het dan met de startpagina van YouTube.', minuten=6),
    ],
    ['Ik weet hoe een feed kiest', 'Ik weet wat een filterbubbel is', 'Ik kan mijn feed bijsturen', 'Ik vind algoritmes nog lastig'],
    [('Feed Fabriek op Master', 'Houd 90 gebruikers blij zonder dat iemand in een bubbel belandt.', '#/module/feed-fabriek'),
     ('Beklim de Datatoren', 'Elke etage een andere puzzel. Hoe hoog kom jij?', '#/module/datatoren')])

voeg(16, 'Klopt dit wel?', P3, '--c-cyan', ['21B-1', '21B-2', '21B-3', '21A-5'],
    ['een bericht controleren met een tweede bron', 'omgekeerd zoeken met een afbeelding', 'uitleggen waarom nepnieuws zo snel rondgaat'],
    [
        sorteer('Opwarmen: de factcheck', 'Er gaat een schokkend bericht rond in de groepsapp. In welke volgorde pak je het aan?', [
            'Stop: stuur het nog niet door',
            'Kijk wie het bericht heeft gemaakt en wanneer',
            'Zoek of een andere, betrouwbare site hetzelfde meldt',
            'Beslis: delen, niet delen of zeggen dat het niet klopt',
        ], [2, 0, 3, 1], 'Precies. Stoppen kost één seconde. Daarna kijk je naar de bron en zoek je een tweede bron. Pas dan beslis je.',
            'Wat moet je als allereerste juist nog niet doen?'),
        uitleg('Zo check je een bericht', [
            ('Lees zijwaarts', 'Factcheckers blijven niet lang op de site zelf. Ze openen een nieuw tabblad en zoeken wat anderen over die site zeggen. Dat heet zijwaarts lezen.'),
            ('Omgekeerd zoeken', 'Je kunt ook zoeken met een foto. Klik met rechts op een afbeelding en kies zoeken met Google Lens, of ga naar tineye.com. Zo zie je of een foto al jaren oud is.'),
            ('Waarom trapt iedereen erin?', 'Berichten die je boos, bang of blij maken deel je sneller. En iets wat past bij wat je al dacht, geloof je eerder. Voel je meteen iets sterks? Dan is dat juist het moment om te checken.'),
        ]),
        module('Op jacht naar bewijs', 'bronjacht', 'starter', 'Zoek echt op internet. Kom terug met bewijs waarmee je een ander kunt overtuigen.', minuten=14),
        doe('Welk gezicht bestaat echt?', 'Kun jij een echte foto onderscheiden van een gezicht dat door een computer is gemaakt?', [
            'Ik heb de web-missie geopend en tien rondes gespeeld.',
            'Ik heb gelet op oren, brillen, haren en de achtergrond.',
            'Ik heb mijn score ingevuld in de missie.',
        ], link=('#/missie/echt-gezicht', 'Web-missie: Welk gezicht bestaat echt?'), tip='Nieuwe AI maakt steeds minder fouten. Vertrouw daarom op de bron, niet alleen op je ogen.', minuten=8),
    ],
    ['Ik kan een bericht checken met een tweede bron', 'Ik kan zoeken met een afbeelding', 'Ik weet waarom nepnieuws snel rondgaat', 'Ik twijfel nog vaak of iets klopt'],
    [('Bronjacht op Pro', 'Lastigere berichten, minder hulp.', '#/module/bronjacht'),
     ('Reis terug in de tijd', 'Bekijk hoe een bekende website er vroeger uitzag.', '#/missie/tijdmachine')])

voeg(17, 'Wat verraadt een foto?', P3, '--c-coral', ['23A-1', '23A-4', '23B-4'],
    ['opnoemen wat een foto over iemand vertelt', 'een foto veilig maken voordat ik hem deel', 'vertellen welke rechten ik heb over mijn gegevens'],
    [
        bakjes('Opwarmen: wie mag dit weten?', 'Welke gegevens kun je gerust delen en welke zeggen te veel?',
            ['Kan meestal', 'Liever niet'],
            [
                ('Een foto van je zelfgebakken taart', 0, 'Zolang er geen adres of naam in beeld is, zegt een taart weinig over jou.'),
                ('Een foto van je nieuwe fiets voor je huisnummer', 1, 'Nu weet iedereen wat er te halen valt en waar.'),
                ('Je hoogste score in een game', 0, 'Leuk om te delen en niemand kan je ermee vinden.'),
                ('Je schoolpas met pasfoto en leerlingnummer', 1, 'Naam, foto, school en nummer in één beeld.'),
                ('"Wij zijn twee weken op vakantie!"', 1, 'Ook een inbreker leest mee. Deel het als je terug bent.'),
                ('Een tekening die je zelf hebt gemaakt', 0, 'Van jou, en je geeft niets weg over waar je bent.'),
            ], afsluiter='Eén detail zegt weinig. Vijf details samen vertellen waar je woont.'),
        uitleg('Puzzelstukjes', [
            ('Kleine stukjes, groot plaatje', 'Een straatnaam in de achtergrond, een sportshirt, een bushalte. Los zeggen ze weinig. Wie ze combineert, weet in welke wijk je woont en op welke club je zit.'),
            ('Onzichtbare gegevens', 'In een fotobestand kan ook staan wanneer en waar de foto is gemaakt. Dat heet metadata. In de instellingen van je camera kun je de locatie uitzetten.'),
            ('Jouw rechten', 'In Europa geldt de AVG. Je mag een bedrijf vragen welke gegevens het van je heeft en vragen om ze te verwijderen. Een foto van een ander deel je alleen als die persoon dat goed vindt.'),
        ]),
        module('Speur als een onderzoeker', 'foto-speurder', 'starter', 'Vind alle aanwijzingen. Maak daarna een post waar niemand iets aan heeft.'),
        doe('Privacycheck van je eigen telefoon', 'Loop deze punten na op je telefoon of laptop.', [
            'Ik heb gekeken of mijn camera de locatie bij foto\'s opslaat.',
            'Ik heb van één app gecontroleerd wie mijn profiel kan zien.',
            'Ik heb van twee apps bekeken of ze mijn microfoon of camera echt nodig hebben.',
            'Ik heb minstens één ding uitgezet of bewust aan gelaten.',
        ], tip='Op dit platform kun je zelf zien wat er over jou bewaard wordt. Klik op je figuur en dan op Privacy.', minuten=8),
    ],
    ['Ik weet wat een foto kan verraden', 'Ik kan een foto veilig maken', 'Ik ken mijn rechten over mijn gegevens', 'Ik wil meer weten over privacy'],
    [('Foto Speurder op Master', 'Bijna onzichtbare aanwijzingen. Voor scherpe ogen.', '#/module/foto-speurder'),
     ('Check een verdachte link', 'Zoek uit van welke site een link echt is.', '#/missie/link-lab')])

voeg(18, 'Data: antwoorden in een berg cijfers', P3, '--c-volt', ['21C-1', '21C-2', '21C-3', '21C-6'],
    ['een vraag beantwoorden met een tabel', 'een misleidende grafiek herkennen', 'uitleggen dat data nooit het hele verhaal vertelt'],
    [
        bakjes('Opwarmen: is dit data?', 'Data zijn gegevens die je kunt verzamelen, tellen of vergelijken. Wat kun je zo in een tabel zetten?',
            ['Zo in een tabel', 'Lastig te meten'],
            [
                ('Het aantal doelpunten per wedstrijd', 0, 'Een getal per wedstrijd. Ideaal voor een tabel.'),
                ('Hoe gezellig een klas is', 1, 'Je kunt het vragen met een cijfer, maar je meet dan een mening, niet de gezelligheid zelf.'),
                ('De temperatuur per uur', 0, 'Een sensor meet dit vanzelf.'),
                ('Hoe mooi een liedje is', 1, 'Je kunt wel tellen hoe vaak het is beluisterd. Dat is niet hetzelfde.'),
                ('Hoeveel stappen je zet', 0, 'Je telefoon houdt het bij. Dat is data over jou.'),
                ('Of iemand een goede vriend is', 1, 'Het aantal berichten zegt niet of iemand er voor je is.'),
            ], afsluiter='Niet alles wat telt, kun je tellen.'),
        uitleg('Slim omgaan met cijfers', [
            ('Eerst de vraag', 'Begin niet met cijfers, maar met een vraag. Bijvoorbeeld: op welke dag is de kantine het drukst? Dan weet je welke kolom je nodig hebt en wat je mag weglaten.'),
            ('Wie zit er niet in?', 'Vraag je alleen gamers naar hun hobby, dan lijkt iedereen te gamen. Vraag dus altijd: wie is er geteld, wanneer, en wie ontbreekt?'),
            ('Een grafiek kan liegen', 'De cijfers kunnen kloppen terwijl de grafiek je fopt. Begint de as niet bij nul? Dan lijkt een klein verschil enorm.'),
        ]),
        module('Los de zaak op', 'data-detective', 'starter', 'Haal het antwoord uit de tabel. Filter en sorteer tot je het zeker weet.'),
        doe('Onderzoek je eigen klas', 'Doe een mini-onderzoek in Excel. Gebruik geen namen.', [
            'Ik heb één vraag bedacht waar een getal uitkomt. Bijvoorbeeld: hoeveel minuten reis je naar school?',
            'Ik heb het aan minstens acht klasgenoten gevraagd en de getallen onder elkaar in Excel gezet.',
            'Ik heb het gemiddelde laten uitrekenen met =GEMIDDELDE(A1:A8). Pas de cellen aan jouw lijst aan.',
            'Ik heb er een staafdiagram van gemaakt met Invoegen, Grafieken.',
            'Ik heb opgeschreven wat mijn onderzoek niet vertelt.',
        ], tip='Tel ook de hoogste en laagste op: =MAX(A1:A8) en =MIN(A1:A8).', klaar='Je hebt een echt data-onderzoek gedaan.', minuten=14),
    ],
    ['Ik kan een vraag beantwoorden met een tabel', 'Ik herken een misleidende grafiek', 'Ik kan een gemiddelde uitrekenen in Excel', 'Ik vind Excel nog lastig'],
    [('Data Detective op Pro', 'Vieze data, dubbele rijen en ontbrekende waarden.', '#/module/data-detective'),
     ('Bits en codes', 'Zoek uit hoe computers cijfers bewaren in de Datatoren.', '#/module/datatoren')])

voeg(19, 'Zo leert een computer', P3, '--c-violet', ['21D-1', '21D-3', '21D-5', '21C-5'],
    ['het verschil uitleggen tussen een regel en een getrainde AI', 'zelf een AI trainen met voorbeelden', 'vertellen waarom slechte voorbeelden een slechte AI geven'],
    [
        bakjes('Opwarmen: regel of geleerd?', 'Sommige apparaten volgen een vaste regel. Andere hebben geleerd van heel veel voorbeelden.',
            ['Vaste regel', 'Geleerd van voorbeelden'],
            [
                ('Een thermostaat die aangaat onder de 19 graden', 0, 'Als kouder dan 19, dan aan. Eén regel is genoeg.'),
                ('Je telefoon die jouw gezicht herkent', 1, 'Niemand kan in regels opschrijven hoe een gezicht eruitziet. Het systeem leerde van voorbeelden.'),
                ('Een rekenmachine', 0, 'Rekenregels zijn altijd hetzelfde.'),
                ('Spraak omzetten in tekst', 1, 'Iedereen praat anders. Daarom leerde de computer van duizenden uren spraak.'),
                ('Een lift die naar jouw verdieping gaat', 0, 'Knop 3 is verdieping 3.'),
                ('Een spamfilter dat steeds beter wordt', 1, 'Elke mail die mensen als spam aanklikken, is een nieuw voorbeeld.'),
            ], afsluiter='Regels zijn makkelijk te controleren. Een getrainde AI kan meer, maar is lastiger te begrijpen.'),
        uitleg('Trainen met voorbeelden', [
            ('Voorbeelden met een label', 'Je laat de computer honderden plaatjes zien en zegt erbij wat het is: kat, hond, kat. De computer zoekt zelf patronen die bij elk label passen.'),
            ('Hij snapt het niet echt', 'Zaten alle honden op de foto\'s in het gras? Dan leert de AI misschien dat gras een hond is. Een AI ziet patronen, geen betekenis.'),
            ('Eerlijke voorbeelden', 'Mist er een groep in de voorbeelden, dan maakt de AI juist bij die groep fouten. Dat heet bias. Bij een appel is dat grappig, bij een sollicitatie niet.'),
        ]),
        module('Train een mini-AI', 'train-je-model', 'starter', 'Geef voorbeelden en test je model. Snapt hij ook een groene appel?'),
        doe('Leer de computer kijken', 'Train nu een echte AI met je eigen camera, of met plaatjes als je geen camera wilt gebruiken.', [
            'Ik heb twee dingen gekozen die de AI uit elkaar moet houden, bijvoorbeeld een pen en een gum. Geen gezichten.',
            'Ik heb het model getraind met weinig voorbeelden en getest.',
            'Ik heb het nog een keer gedaan met veel meer voorbeelden.',
            'Ik heb de uitkomsten ingevuld in de missie.',
        ], link=('#/missie/leer-computer', 'Web-missie: Leer de computer kijken'), tip='Draai het voorwerp rond en verander de achtergrond. Dan leert de AI het ding zelf en niet je tafel.', minuten=12),
    ],
    ['Ik weet wat trainen met voorbeelden is', 'Ik heb zelf een AI getraind', 'Ik kan uitleggen wat bias is', 'Ik snap AI nog niet zo goed'],
    [('Train je Model op Master', 'Kun jij een model eerlijk maken met weinig voorbeelden?', '#/module/train-je-model'),
     ('Tekenduel met een AI', 'Teken sneller dan de computer kan raden.', '#/missie/tekenduel')])

voeg(20, 'Praten met een chatbot', P3, '--c-violet', ['21D-2', '21D-4', '21D-7'],
    ['een duidelijke opdracht schrijven voor een chatbot', 'een verzonnen antwoord herkennen', 'uitleggen wanneer ik AI beter niet gebruik'],
    [
        bakjes('Opwarmen: slim of niet slim?', 'Je maakt een opdracht voor school. Waar helpt een chatbot je echt bij?',
            ['Slim gebruik', 'Niet slim'],
            [
                ('Vragen of hij iets in makkelijke woorden uitlegt', 0, 'Handig als het boek te lastig is. Check het daarna met je boek.'),
                ('Je hele verslag laten schrijven en inleveren', 1, 'Je leert niets en het is niet jouw werk.'),
                ('Tien overhoorvragen laten maken over een hoofdstuk', 0, 'Zo oefen je zelf. De bot is dan je overhoorder.'),
                ('Je adres en wachtwoord typen zodat hij je helpt', 1, 'Zet nooit persoonlijke gegevens in een chatbot.'),
                ('Ideeën vragen voor een onderwerp', 0, 'Prima om op gang te komen. Jij kiest en jij maakt.'),
                ('Het antwoord overnemen zonder te checken', 1, 'Een chatbot kan heel zeker klinken en toch fout zitten.'),
            ], afsluiter='Vuistregel: laat AI je helpen denken, niet voor je denken. En volg altijd de regels van je docent.'),
        uitleg('Wat gebeurt er in een chatbot?', [
            ('Hij voorspelt woorden', 'Een chatbot voorspelt steeds welk stukje tekst waarschijnlijk volgt. Hij heeft geleerd van enorm veel tekst. Daardoor klinkt het logisch, ook als het niet waar is.'),
            ('Hallucineren', 'Weet een chatbot iets niet, dan verzint hij soms een antwoord. Een boek dat niet bestaat, een datum die niet klopt. Dat heet hallucineren.'),
            ('Een goede opdracht', 'Zeg wat je wilt, voor wie het is, hoe lang het moet zijn en welke informatie hij moet gebruiken. Hoe preciezer jij bent, hoe minder hij hoeft te verzinnen.'),
        ]),
        module('Neem de bot een verhoor af', 'bot-verhoor', 'starter', 'Betrap de bot op verzinsels en schrijf een opdracht waar hij niet onderuit kan.'),
        sorteer('Verbeter de opdracht', 'Zet deze opdrachten op volgorde. Begin met de vaagste en eindig met de beste.', [
            'Schrijf iets over honden.',
            'Schrijf een tekst over honden voor een poster.',
            'Schrijf een korte tekst over honden voor een poster van het asiel.',
            'Schrijf een vrolijke tekst van 40 woorden voor een poster. Doel: mensen op zaterdag naar het asiel laten komen.',
        ], [3, 1, 0, 2], 'Mooi. In de laatste staat voor wie, waarom, hoe lang en welke toon. Dan hoeft de bot bijna niets te raden.',
            'Kijk hoeveel de bot nog zelf moet verzinnen: voor wie is het, hoe lang en waarom?', fase='doen'),
    ],
    ['Ik kan een goede opdracht schrijven', 'Ik weet wat hallucineren is', 'Ik weet wanneer ik AI beter niet gebruik', 'Ik wil meer oefenen met AI'],
    [('Bot Verhoor op Master', 'De bot liegt nu veel slimmer.', '#/module/bot-verhoor'),
     ('Duel in slimme opdrachten', 'Daag een klasgenoot uit voor 60 seconden puzzels.', '#/duel')])

voeg(21, 'Denk als een hacker', P3, '--c-coral', ['23A-2', '23A-3', '23A-4', '23A-6'],
    ['uitleggen wat een ethische hacker doet', 'zwakke plekken in een systeem herkennen', 'een zwakke plek ook weer dichten'],
    [
        bakjes('Opwarmen: mag dit?', 'Hacken is niet altijd slecht. Het gaat om toestemming. Wat mag wel en wat mag niet?',
            ['Mag', 'Strafbaar'],
            [
                ('Je eigen wifi thuis testen, met goedvinden van je ouders', 0, 'Je hebt toestemming van de eigenaar.'),
                ('Inloggen op het account van een klasgenoot omdat je het wachtwoord weet', 1, 'Zonder toestemming binnenkomen is strafbaar. Ook als het wachtwoord op een briefje stond.'),
                ('Een bedrijf betaalt je om lekken te zoeken', 0, 'Dat is het werk van een ethische hacker, ook wel pentester.'),
                ('Een lek netjes melden volgens de regels op de website', 0, 'Veel organisaties hebben zulke regels. Zoek op responsible disclosure.'),
                ('De schoolwebsite platleggen voor de grap', 1, 'Een ddos-aanval is een misdrijf. Ook als het maar vijf minuten duurt.'),
                ('Gegevens uit een lek downloaden om te kijken wie erin staat', 1, 'Die gegevens zijn gestolen. Afblijven dus.'),
            ], afsluiter='Dezelfde kennis, een andere keuze. Zonder toestemming is het een misdrijf.'),
        uitleg('Zo denkt een beveiliger', [
            ('Zoek de zwakste plek', 'Een sterk slot op de voordeur helpt niet als het raam openstaat. Hackers zoeken het raam: een standaardwachtwoord, een oude versie of een medewerker die te aardig is.'),
            ('Mensen zijn ook een ingang', 'Vaak wordt er niets gekraakt, maar gewoon gevraagd. "Hoi, ik ben van ICT, wat is je code?" Dat heet social engineering.'),
            ('Laagjes', 'Goede beveiliging heeft lagen: een lang wachtwoord, een tweede stap, updates en back-ups. Valt één laag weg, dan houden de andere het tegen.'),
        ]),
        module('Breek in en dicht het gat', 'glitch-heist', 'starter', 'Dit is een nepbedrijf dat jou toestemming geeft. Vind de zwakke plekken en repareer ze daarna.', minuten=14),
        koppel('Aanval en verdediging', [
            ('Standaardwachtwoord', 'Meteen veranderen zodra een apparaat nieuw is.'),
            ('Oude software', 'Updates installeren, want die dichten bekende gaten.'),
            ('Social engineering', 'Nooit een code geven. Zelf terugbellen op een bekend nummer.'),
            ('Gijzelsoftware', 'Een back-up die niet aan je laptop vastzit.'),
            ('Gelekt wachtwoord', 'Overal een ander wachtwoord en een tweede stap aanzetten.'),
        ], 'Links staat het gevaar. Zoek rechts de beste verdediging.'),
    ],
    ['Ik weet wat een ethische hacker doet', 'Ik kan zwakke plekken herkennen', 'Ik weet hoe je in lagen beveiligt', 'Ik wil hier meer over leren'],
    [('Glitch Heist op Master', 'Een bedrijf dat zijn zaken bijna op orde heeft. Bijna.', '#/module/glitch-heist'),
     ('Geheimschrift kraken', 'In de Datatoren kraak je codes, etage na etage.', '#/module/datatoren')])

voeg(22, 'Storm in de groepsapp', P3, '--c-coral', ['23B-1', '23A-5', '23B-4'],
    ['ingrijpen als een groepsapp uit de hand loopt', 'iemand steunen die gepest wordt', 'vertellen waar je hulp vindt'],
    [
        bakjes('Opwarmen: olie of water?', 'Er is ruzie in de app. Wat maakt het vuur groter en wat blust het?',
            ['Olie op het vuur', 'Water'],
            [
                ('Een screenshot doorsturen naar een andere groep', 0, 'Nu weten nog dertig mensen het. Het is niet meer terug te halen.'),
                ('De persoon apart vragen hoe het gaat', 1, 'Eén bericht kan al veel verschil maken.'),
                ('Alleen een lachend plaatje sturen', 0, 'Het lijkt klein, maar het voelt als partij kiezen.'),
                ('"Jongens, dit gaat te ver, stop even."', 1, 'Rustig en duidelijk. Vaak denken meer mensen er zo over.'),
                ('Een nieuwe groep maken zonder die ene persoon', 0, 'Buitensluiten is ook pesten.'),
                ('Bewijs bewaren en het aan je mentor vertellen', 1, 'Dat is geen klikken. Dat is helpen.'),
            ], afsluiter='Niets doen is ook een keuze. De meeste mensen in een groep kijken alleen toe.'),
        uitleg('De kracht van de kijker', [
            ('Het omstandereffect', 'Hoe meer mensen iets zien, hoe minder iemand iets doet. Iedereen denkt dat een ander het wel oplost. Weet je dit, dan kun jij het doorbreken.'),
            ('Drie dingen die je kunt doen', 'Zeg er iets van als je dat durft. Stuur het slachtoffer een aardig bericht. Haal er een volwassene bij. Eén van de drie is al goed.'),
            ('Hulp', 'Praten kan met je mentor of iemand anders die je vertrouwt. Je kunt ook gratis en anoniem chatten of bellen met de Kindertelefoon: 0800-0432. Bij online problemen helpt helpwanted.nl.'),
        ]),
        module('Stop de storm', 'groepsapp-storm', 'starter', 'De foto van Sam gaat hard rond. Je hebt weinig tijd. Wie spreek je aan?'),
        doe('Regels voor jullie groepsapp', 'Maak in een groepje van drie vier regels waar jullie je echt aan willen houden.', [
            'We hebben besproken wat vervelend is in onze apps, zonder namen te noemen.',
            'We hebben vier korte regels gemaakt die zeggen wat je wel doet.',
            'We hebben afgesproken wat we doen als iemand zich er niet aan houdt.',
            'Eén van ons vertelt de regels aan de klas.',
        ], tip='"Na tien uur stil" werkt beter dan "niet zo veel appen".', minuten=10),
    ],
    ['Ik weet wat het omstandereffect is', 'Ik weet hoe ik iemand kan steunen', 'Ik weet waar ik hulp kan vinden', 'Ik vind het moeilijk om er iets van te zeggen'],
    [('Groepsapp Storm op Pro', 'Meer mensen, minder tijd, lastigere keuzes.', '#/module/groepsapp-storm'),
     ('Maak een campagne', 'Ontwerp een poster die mensen laat ingrijpen.', '#/module/campagne-lab')])

# =========================================================================== PERIODE 4
voeg(23, 'Programmeren: herhalen en kiezen', P4, '--c-violet', ['22B-1', '22B-3', '22B-4'],
    ['een herhaling gebruiken in plaats van dezelfde opdracht tien keer', 'uitleggen wat als en anders doen', 'code van een ander lezen'],
    [
        sorteer('Opwarmen: ochtendprogramma', 'Dit programma maakt een robot klaar voor school. Zet het in een volgorde die werkt.', [
            'Als de wekker gaat: word wakker',
            'Herhaal tot je aangekleed bent: trek het volgende kledingstuk aan',
            'Als het regent: pak een jas. Anders: laat de jas hangen',
            'Loop naar buiten en doe de deur dicht',
        ], [1, 3, 0, 2], 'Klopt. Je ziet hier de drie bouwstenen al: een start, een herhaling en een keuze.',
            'Je kunt pas naar buiten als je weet of je een jas nodig hebt.'),
        uitleg('Drie bouwstenen', [
            ('Volgorde', 'Een computer doet precies wat er staat, van boven naar beneden. Staat er iets verkeerd, dan gaat het ook precies verkeerd.'),
            ('Herhaling', 'Schrijf niet tien keer stap vooruit. Schrijf: herhaal 10 keer, stap vooruit. Korter, en je hoeft maar op één plek iets te veranderen. Dat heet een lus.'),
            ('Keuze', 'Met als en anders laat je het programma kiezen. Als de bal binnen is, tel een punt. Anders, probeer opnieuw.'),
        ]),
        module('Laat de robot dansen', 'ritme-robot', 'starter', 'Maak de show met zo weinig mogelijk blokken. Zie je iets twee keer? Maak er een lus van.'),
        doe('Doolhofpiloot', 'Stuur een figuurtje door een doolhof met blokken. Vanaf een paar levels heb je lussen en keuzes nodig.', [
            'Ik heb minstens vier levels gehaald.',
            'Ik heb minstens één keer een herhaling gebruikt.',
            'Ik heb na een level gekeken naar de echte JavaScript-code die dan verschijnt.',
            'Ik heb ingevuld tot welk level ik kwam.',
        ], link=('#/missie/doolhof', 'Web-missie: Doolhofpiloot'), tip='Loop je vast? Loop de route met je vinger en zeg hardop wat je doet. Dat is je code.', minuten=12),
    ],
    ['Ik kan een lus gebruiken', 'Ik snap als en anders', 'Ik kan code van een ander lezen', 'Ik vind programmeren nog lastig'],
    [('Ritme Robot op Master', 'Lussen in lussen. Hoe kort wordt jouw code?', '#/module/ritme-robot'),
     ('Strafschop Script op Pro', 'De keeper leert mee. Jouw code moet dus slimmer.', '#/module/strafschop-script')])

voeg(24, 'Fouten vinden: denk als een debugger', P4, '--c-violet', ['22B-4', '22B-5', '22A-3', '22A-6'],
    ['stap voor stap een fout opsporen', 'een groot probleem in kleine stukken knippen', 'uitleggen waarom fouten maken erbij hoort'],
    [
        sorteer('Opwarmen: de lamp doet het niet', 'Iemand roept: het werkt niet! Hoe zoek je slim naar de fout?', [
            'Kijk precies wat er gebeurt en wat er had moeten gebeuren',
            'Bedenk één mogelijke oorzaak',
            'Verander één ding en test opnieuw',
            'Nog niet goed? Zet het terug en probeer de volgende oorzaak',
        ], [3, 0, 2, 1], 'Zo werkt een programmeur ook. Verander steeds één ding, anders weet je niet wat hielp.',
            'Je kunt pas iets veranderen als je weet wat er precies misgaat.'),
        uitleg('Debuggen', [
            ('Een bug is normaal', 'Elke programmeur maakt elke dag fouten. Het verschil zit in hoe je zoekt. Rustig, stap voor stap en zonder te gokken.'),
            ('De badeendtruc', 'Leg je code regel voor regel uit aan een badeend, of aan je buur. Vaak hoor je de fout zodra je hem hardop zegt. Programmeurs doen dit echt.'),
            ('Knip het op', 'Een groot probleem is eng. Knip het in kleine stukken en test elk stuk apart. Werkt stuk één? Dan zit de fout verderop.'),
        ]),
        module('Beklim de Datatoren', 'datatoren', 'starter', 'Acht etages met puzzels. Loop je vast, gebruik dan de badeendtruc.', minuten=14),
        module('Slimmer dan de keeper', 'strafschop-script', 'pro', 'Je code werkte, maar de keeper leert mee. Test, kijk wat er misgaat en pas één ding aan.', minuten=10),
    ],
    ['Ik kan stap voor stap een fout zoeken', 'Ik kan een probleem opknippen', 'Ik ken de badeendtruc', 'Ik geef nog snel op bij een fout'],
    [('Datatoren op Eindeloos', 'Vanaf etage 30 gaat de klok lopen.', '#/module/datatoren'),
     ('Chipbouwer', 'Bouw een computer uit losse schakelaars. Dit is echt pittig.', '#/missie/chipbouwer')])

voeg(25, 'Maak je eigen game in Scratch', P4, '--c-amber', ['22B-3', '22B-5', '22A-4'],
    ['een eigen spel bouwen met events, lussen en punten', 'mijn spel laten testen en verbeteren', 'mijn project opslaan als bestand'],
    [
        koppel('Opwarmen: taal van Scratch', [
            ('Sprite', 'Een figuur in je spel dat je kunt programmeren.'),
            ('Event', 'Iets waardoor je code start, zoals de groene vlag of een toets.'),
            ('Variabele', 'Een doosje met een naam waarin je iets bewaart, zoals je score.'),
            ('Lus', 'Code die steeds opnieuw wordt uitgevoerd.'),
            ('Voorwaarde', 'Een vraag met ja of nee, zoals: raak ik de rand?'),
        ], fase='start'),
        uitleg('Van idee naar spel', [
            ('Klein beginnen', 'Maak eerst iets dat werkt, hoe simpel ook. Een figuur dat beweegt. Daarna iets om te vangen. Daarna pas punten, geluid en levels.'),
            ('Wat maakt een spel leuk?', 'Een duidelijk doel, een kans dat het misgaat en steeds een beetje moeilijker. Probeer het uit op een ander. Kijk waar die vastloopt en zeg niets voor.'),
            ('Je werk bewaren', 'Je hebt geen account nodig. Kies in het menu Bestand voor opslaan op je computer. Je krijgt een .sb3-bestand dat je later weer kunt openen.'),
        ]),
        doe('Bouw je vangspel', 'Bouw een spel waarin je iets vangt of juist ontwijkt. Kies zelf het thema: voetbal, dieren, ruimte, mode, eten.', [
            'Ik heb een figuur dat beweegt met de pijltjestoetsen.',
            'Er valt of beweegt iets vanzelf, met een lus.',
            'Er is een variabele Score die omhooggaat als ik iets vang.',
            'Het spel eindigt: na 30 seconden, bij drie missers of bij 10 punten.',
            'Ik heb het opgeslagen op mijn computer als .sb3-bestand.',
        ], link=('https://scratch.mit.edu/projects/editor/', 'Scratch (geen account nodig)'), tip='Zit je vast? Maak eerst alleen het bewegen af en test dat.', klaar='Je hebt een eigen game gemaakt.', minuten=22),
        doe('Laat je spel keuren', 'Het platform kijkt in je bestand welke bouwstenen je hebt gebruikt. Het bestand blijft op je eigen laptop.', [
            'Ik heb mijn .sb3-bestand laten keuren in de missie.',
            'Een klasgenoot heeft mijn spel gespeeld en één tip gegeven.',
            'Ik heb die tip verwerkt, of ik kan uitleggen waarom niet.',
        ], link=('#/missie/scratch-keuring', 'Web-missie: Scratch-keuring'), minuten=8),
    ],
    ['Ik heb een eigen spel gemaakt', 'Ik kan een score bijhouden met een variabele', 'Ik heb een tip van een ander verwerkt', 'Ik wil mijn spel nog afmaken'],
    [('Voeg een level 2 toe', 'Laat je spel sneller worden bij 10 punten en laat het opnieuw keuren.', '#/missie/scratch-keuring'),
     ('Teken je eigen figuur', 'Maak een bewegend figuurtje in de Pixelstudio en gebruik het in je spel.', '#/maken/pixels')])

voeg(26, 'Bouw je eigen webpagina', P4, '--c-cyan', ['22A-2', '22A-4', '22A-5', '22B-1'],
    ['uitleggen wat HTML en CSS doen', 'een eigen webpagina maken met kop, tekst en kleur', 'beeld gebruiken dat ik mag gebruiken'],
    [
        bakjes('Opwarmen: skelet of kleding?', 'HTML is het skelet van een pagina, CSS is de kleding. Wat hoort waar?',
            ['HTML: wat er staat', 'CSS: hoe het eruitziet'],
            [
                ('Een kop met de naam van je club', 0, 'De tekst en dat het een kop is, staat in de HTML.'),
                ('De kop is paars', 1, 'Kleur is uiterlijk, dus CSS.'),
                ('Een lijst met trainingstijden', 0, 'Een lijst is inhoud. In HTML gebruik je daarvoor ul en li.'),
                ('Ronde hoeken aan een foto', 1, 'Vorm is uiterlijk. In CSS heet dat border-radius.'),
                ('Een link naar de inschrijfpagina', 0, 'Een link maak je in HTML met de letter a.'),
                ('Meer ruimte tussen de regels', 1, 'Ruimte regel je met CSS.'),
            ], afsluiter='Elke website die je bezoekt bestaat hieruit. Druk maar eens op Ctrl + U.'),
        uitleg('Wat elke website heeft', [
            ('Tags', 'HTML zet tekst tussen tags. <h1>Welkom</h1> maakt een grote kop. De tag met een schuine streep zegt: hier stopt het.'),
            ('CSS is een regel', 'h1 { color: purple; } betekent: maak alle grote koppen paars. Links wat je bedoelt, tussen de haken hoe het eruitziet.'),
            ('Mag je die foto gebruiken?', 'Een foto van internet is van de maker, ook als er geen naam bij staat. Zoek beeld met een vrije licentie, zoals op Pixabay of met Creative Commons, of maak het zelf.'),
        ]),
        module('Website voor een club', 'clubsite-studio', 'starter', 'Typ echte HTML en CSS. Je ziet meteen wat er verandert.'),
        doe('Maak iets van jezelf', 'Maak in de Webstudio een pagina over iets wat jij leuk vindt. Zet er geen echte naam, foto of adres op.', [
            'Mijn pagina heeft een kop, een stuk tekst en een lijst.',
            'Ik heb minstens drie dingen veranderd met CSS.',
            'De tekst is goed leesbaar op de achtergrond.',
            'Ik heb mijn pagina gedownload.',
        ], link=('#/maken/website', 'Maaklab: Webstudio'), tip='Verander steeds één ding en kijk wat er gebeurt. Zo leer je het snelst.', minuten=14),
    ],
    ['Ik weet wat HTML en CSS doen', 'Ik heb een eigen pagina gemaakt', 'Ik weet welk beeld ik mag gebruiken', 'Ik vind code typen nog lastig'],
    [('Clubsite Studio op Master', 'Bouw een pagina na zonder voorbeeldcode.', '#/module/clubsite-studio'),
     ('Kleurenkeurder', 'Test of jouw kleuren voor iedereen leesbaar zijn.', '#/missie/kleurenkeurder')])

voeg(27, 'Ontwerpen dat opvalt', P4, '--c-amber', ['22A-1', '22A-2', '22A-4', '23C-1'],
    ['een poster maken die in drie seconden duidelijk is', 'kleur en contrast slim gebruiken', 'mijn ontwerp verbeteren na een test'],
    [
        bakjes('Opwarmen: drie seconden', 'Mensen lopen langs je poster en kijken drie seconden. Wat helpt en wat stoort?',
            ['Helpt', 'Stoort'],
            [
                ('Eén grote kop van vijf woorden', 0, 'In drie seconden lees je niet meer.'),
                ('Zes verschillende lettertypes', 1, 'Kies er twee. Anders weet het oog niet waar het moet kijken.'),
                ('Donkere letters op een lichte achtergrond', 0, 'Veel contrast leest makkelijk, ook van ver.'),
                ('Gele letters op wit', 1, 'Bijna onzichtbaar. Zeker voor mensen die minder goed zien.'),
                ('Lege ruimte rond het belangrijkste', 0, 'Rust maakt juist dat het opvalt.'),
                ('Alle informatie even groot', 1, 'Dan is niets belangrijk. Maak verschil.'),
            ], afsluiter='Een goed ontwerp voelt simpel. Dat is het lastigste wat er is.'),
        uitleg('Vier knoppen van een ontwerper', [
            ('Contrast', 'Maak verschil: groot en klein, licht en donker. Wat het belangrijkst is, krijgt het meeste verschil.'),
            ('Uitlijnen', 'Zet dingen op één lijn. Een poster met alles schots en scheef voelt rommelig, ook als je niet weet waarom.'),
            ('Testen', 'Laat iemand drie seconden kijken en haal je ontwerp weg. Wat weet diegene nog? Dat is wat je poster echt zegt.'),
        ]),
        module('Campagne voor een goed doel', 'campagne-lab', 'starter', 'Maak een poster en kijk of er iemand blijft staan. Verander daarna één ding en test opnieuw.'),
        doe('Jouw poster', 'Maak in Word of PowerPoint een poster van één pagina voor iets wat jij belangrijk vindt. Bijvoorbeeld een actie, een sport of een dier.', [
            'Mijn poster heeft één kop van hooguit zes woorden.',
            'Ik gebruik hooguit twee lettertypes en drie kleuren.',
            'Ik heb beeld gebruikt dat vrij te gebruiken is, met de maker erbij.',
            'Ik heb de test van drie seconden gedaan met een klasgenoot.',
            'Ik heb daarna één ding verbeterd.',
        ], tip='Knijp je ogen dicht tot spleetjes. Wat je dan nog ziet, is wat opvalt.', klaar='Mooi. Hang hem op.', minuten=16),
    ],
    ['Ik kan contrast gebruiken', 'Ik heb een poster gemaakt', 'Ik heb mijn ontwerp getest en verbeterd', 'Ik weet nog niet goed wat mooi werkt'],
    [('Campagne Lab op Master', 'Drie doelgroepen, één poster.', '#/module/campagne-lab'),
     ('Maak muziek bij je campagne', 'Klik een herkenbaar geluid in elkaar in het Beatlab.', '#/maken/beats')])

voeg(28, 'Presenteren zonder slaapdia\'s', P4, '--c-amber', ['21A-3', '22A-2', '22A-4'],
    ['een dia maken met weinig tekst en sterk beeld', 'een presentatie opbouwen met begin, midden en eind', 'feedback geven waar een ander iets aan heeft'],
    [
        sorteer('Opwarmen: de opbouw', 'Zet deze presentatie over haaien in een volgorde die blijft hangen.', [
            'Vraag: hoeveel mensen sterven er per jaar door een haai?',
            'Het verrassende antwoord, met één grafiek',
            'Uitleg: waarom zijn we dan zo bang?',
            'Slot: wat wil je dat iedereen onthoudt?',
        ], [1, 3, 2, 0], 'Sterk. Je maakt eerst nieuwsgierig, dan komt het antwoord, dan de uitleg en dan de boodschap.',
            'Waarmee maak je mensen nieuwsgierig, voordat je iets uitlegt?'),
        uitleg('Dia\'s die werken', [
            ('Eén idee per dia', 'Mensen kunnen niet tegelijk lezen en luisteren. Staat er veel tekst, dan luistert niemand. Zet één zin of één beeld neer en vertel de rest zelf.'),
            ('Beeld dat iets doet', 'Een plaatje als versiering leidt af. Kies beeld dat je verhaal vertelt en maak het groot. Zet de maker erbij.'),
            ('Tips geven', 'Zeg eerst wat goed werkte en waarom. Geef dan één tip die de ander morgen kan gebruiken. Dus niet: saai. Wel: laat dia drie weg, dan blijft de spanning.'),
        ]),
        module('Open je praktijk', 'dia-dokter', 'starter', 'Stel bij elke dia de diagnose en behandel wat echt pijn doet.'),
        doe('Drie dia\'s, één minuut', 'Maak een mini-presentatie over iets waar jij veel van weet.', [
            'Ik heb precies drie dia\'s: een vraag, een verrassing en een slot.',
            'Op elke dia staan hooguit tien woorden.',
            'Ik heb hem geoefend met een timer: één minuut.',
            'Ik heb hem aan een klasgenoot laten zien en één tip gekregen.',
        ], tip='In PowerPoint start je de presentatie met F5. Met de B-toets maak je het scherm zwart, dan kijkt iedereen naar jou.', minuten=16),
    ],
    ['Ik kan een dia maken met weinig tekst', 'Ik kan een presentatie opbouwen', 'Ik kan nuttige feedback geven', 'Ik vind presenteren spannend'],
    [('Dia Dokter op Master', 'De zwaarste gevallen van het ziekenhuis.', '#/module/dia-dokter'),
     ('Opmaak Atelier op Pro', 'Maak ook je verslagen om door een ringetje te halen.', '#/module/opmaak-atelier')])

voeg(29, 'De cloud staat gewoon ergens', P4, '--c-volt', ['23C-3', '23C-4', '21A-4', '21C-4'],
    ['uitleggen wat een datacenter is', 'opnoemen wat internet kost aan stroom, water en ruimte', 'kiezen hoe ik zelf zuiniger online ben'],
    [
        bakjes('Opwarmen: wat verstuurt veel data?', 'Wat stuurt veel data over het internet en wat maar een klein beetje?',
            ['Veel data', 'Weinig data'],
            [
                ('Een uur video kijken in hoge kwaliteit', 0, 'Video is verreweg het zwaarst. Een uur is al snel een paar gigabyte.'),
                ('Een appje zonder foto', 1, 'Een paar honderd tekens. Bijna niets.'),
                ('Een nieuwe game van 80 gigabyte downloaden', 0, 'Zoveel als weken muziek luisteren.'),
                ('Je rooster openen', 1, 'Vooral tekst, dus licht.'),
                ('Al je foto\'s in de cloud zetten', 0, 'Elke foto is een paar megabyte, en het blijft daar staan.'),
                ('Een mail zonder bijlage', 1, 'Tekst weegt bijna niets.'),
            ], afsluiter='De cloud is de computer van een ander. En die computer staat ergens.'),
        uitleg('Een gebouw vol computers', [
            ('Datacenter', 'Een datacenter is een grote hal vol servers die dag en nacht aanstaan. Alles wat je online doet, komt daar langs.'),
            ('Stroom en koeling', 'Servers worden heet. Ze gebruiken stroom om te rekenen en vaak ook stroom of water om te koelen. Sommige datacenters verwarmen er huizen mee.'),
            ('Afhankelijk', 'Veel sites draaien bij een paar grote bedrijven. Heeft één daarvan een storing, dan ligt opeens van alles plat. Handig en kwetsbaar tegelijk.'),
        ]),
        module('Bouw een serverpark', 'serverpark', 'starter', 'Houd iedereen online en let op de stroom, de buren en de natuur.'),
        doe('Weeg een website', 'Meet hoeveel CO2 een bezoek aan twee websites ongeveer kost. Het is een schatting, maar vergelijken kan wel.', [
            'Ik heb een zware en een lichte website gekozen.',
            'Ik heb beide gemeten en de getallen ingevuld.',
            'Ik kan uitleggen waarom de ene zwaarder is.',
            'Ik heb één ding gekozen dat ik zelf zuiniger kan doen.',
        ], link=('#/missie/website-co2', 'Web-missie: De uitstoot van een website'), minuten=10),
    ],
    ['Ik weet wat een datacenter is', 'Ik weet wat internet kost', 'Ik weet hoe ik zuiniger online kan zijn', 'Ik wil hier meer over weten'],
    [('Serverpark op Master', 'Een hittegolf, een storing en boze buren.', '#/module/serverpark'),
     ('Volg een zeekabel', 'Zoek uit waar het internet Nederland binnenkomt.', '#/missie/kabeljacht')])

voeg(30, 'Wie beslist over morgen?', P4, '--c-volt', ['23C-2', '23C-5', '21D-2', '23B-5'],
    ['voor- en nadelen van nieuwe techniek afwegen', 'een regel bedenken die mensen beschermt', 'vertellen wat ik dit jaar heb geleerd'],
    [
        bakjes('Opwarmen: mens of machine?', 'Wat mag een computer van jou alleen beslissen en waar moet een mens bij zijn? Er is een advies, maar je mag het er straks mee oneens zijn.',
            ['Mag de computer', 'Een mens erbij'],
            [
                ('Welk liedje er nu komt', 0, 'Gaat het mis, dan druk je op volgende. Weinig risico.'),
                ('Of iemand een lening krijgt', 1, 'Dit heeft grote gevolgen. Je wilt kunnen vragen waarom.'),
                ('De snelste route naar het strand', 0, 'Een foutje kost je tien minuten.'),
                ('Of een drone mag schieten', 1, 'Over leven en dood. Veel landen vinden dat een mens dit moet beslissen.'),
                ('Of een mail spam is', 0, 'Handig, zolang je zelf nog in de map kunt kijken.'),
                ('Of je blijft zitten', 1, 'Een docent kent je verhaal. Een computer kent alleen cijfers.'),
            ], afsluiter='Vraag je steeds af: hoe erg is het als het misgaat, en kan iemand het herstellen?'),
        uitleg('Regels voor techniek', [
            ('Techniek is niet neutraal', 'Iemand heeft gekozen wat een app doet, wat er gemeten wordt en wie eraan verdient. Dat zijn keuzes, en keuzes kun je veranderen.'),
            ('Wie maakt de regels?', 'In Europa gelden regels voor privacy en voor AI. Hoe groter het risico, hoe strenger de regels. Sommige dingen zijn verboden, zoals AI die mensen stiekem misleidt met schade als gevolg.'),
            ('Jij doet mee', 'Straks stem je, werk je en kies je welke apps je gebruikt. Misschien bouw je ze zelf. Kijk bij de spellen eens op de beroepenkaart.'),
        ]),
        module('Zit in de Toekomstraad', 'toekomstraad', 'starter', 'Schrijf regels waar de bewoners mee kunnen leven. Iedereen blij krijgen lukt bijna nooit.'),
        doe('Terugblik op je jaar', 'Kijk wat je allemaal kunt. Je begon ooit met een achtergrond instellen.', [
            'Ik heb op mijn pagina Prestaties mijn vaardighedenkaart bekeken.',
            'Ik weet in welke vaardigheid ik het sterkst ben.',
            'Ik heb één spel gekozen dat ik nog een niveau hoger wil spelen.',
            'Ik heb het beste wat ik dit jaar maakte op mijn laptop bewaard.',
            'Ik heb een klasgenoot verteld wat ik het leukst vond.',
        ], link=('#/ik', 'Jouw prestaties'), tip='Volgend schooljaar kun je je figuur, XP en badges meenemen, als je docent dat zo instelt.', minuten=10),
    ],
    ['Ik kan voor- en nadelen afwegen', 'Ik heb een eigen regel bedacht', 'Ik weet waar ik goed in ben', 'Ik wil later iets met ICT doen'],
    [('Toekomstraad op Master', 'Vijf bewoners, vijf meningen en weinig tijd.', '#/module/toekomstraad'),
     ('Haal alles uit de Datatoren', 'Hoe hoog kom jij voor de zomervakantie?', '#/module/datatoren')])
