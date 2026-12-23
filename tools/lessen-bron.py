#!/usr/bin/env python3
"""Bron van alle lessen. Periode 1 en 2 staan hier, periode 3 en 4 in tools/lessen-periode-34.py.

Draai:  python3 tools/lessen-bron.py
Schrijft js/data/lessen/les-01.json t/m les-30.json en js/data/lessen/index.js.

Je kunt de JSON-bestanden ook gewoon met de hand aanpassen; dit script is
alleen een handige plek om alle lessen in één keer te schrijven. Draai je het
opnieuw, dan overschrijft het de JSON-bestanden.

Vaste opbouw van elke les (zo herkennen leerlingen de route meteen):
  Opwarmen (start)  ->  Ontdekken  ->  Doen  ->  Terugkijken (afsluiten)
"""
import json
import pathlib
import runpy

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'js' / 'data' / 'lessen'

P1 = 'Periode 1 · Mijn digitale werkplek'
P2 = 'Periode 2 · Internet en veiligheid'
ZELFCHECK = {
    'type': 'zelfcheck', 'fase': 'afsluiten', 'titel': 'Even terugkijken', 'minuten': 2,
    'opdracht': 'Hoe goed kun je dit nu? Wees eerlijk, dit telt niet mee voor een cijfer.',
}
VRAAG = 'Waar wil je volgende les meer uitleg over?'


def sorteer(titel, opdracht, goed, schud, feedback_goed, hint, minuten=4, fase='start'):
    """`goed` is de juiste volgorde; `schud` zegt in welke volgorde de leerling ze ziet."""
    assert sorted(schud) == list(range(len(goed)))
    return {
        'type': 'sorteer', 'fase': fase, 'titel': titel, 'minuten': minuten, 'opdracht': opdracht,
        'stappen': [goed[j] for j in schud],
        'juisteVolgorde': [schud.index(k) for k in range(len(goed))],
        'feedbackGoed': feedback_goed, 'feedbackHint': hint,
    }


def bakjes(titel, opdracht, bakken, items, afsluiter=None, minuten=5, fase='start'):
    s = {'type': 'bakjes', 'fase': fase, 'titel': titel, 'minuten': minuten, 'opdracht': opdracht,
         'bakken': bakken, 'items': [{'tekst': t, 'bak': b, 'uitleg': u} for t, b, u in items]}
    if afsluiter:
        s['afsluiter'] = afsluiter
    return s


def uitleg(titel, kaarten, minuten=4, fase='ontdekken'):
    out = []
    for k in kaarten:
        kaart = {'kop': k[0], 'tekst': k[1]}
        if len(k) > 2:
            kaart['visual'] = k[2]
        out.append(kaart)
    return {'type': 'uitleg', 'fase': fase, 'titel': titel, 'minuten': minuten, 'kaarten': out}


def koppel(titel, paren, opdracht='Tik op een begrip en daarna op de uitleg die erbij hoort.', minuten=5, fase='doen'):
    return {'type': 'koppel', 'fase': fase, 'titel': titel, 'minuten': minuten, 'opdracht': opdracht,
            'paren': [{'begrip': b, 'uitleg': u} for b, u in paren]}


def doe(titel, opdracht, checklist, tip=None, link=None, klaar=None, minuten=8):
    s = {'type': 'doe', 'fase': 'doen', 'titel': titel, 'minuten': minuten, 'opdracht': opdracht, 'checklist': checklist}
    if link:
        s['link'] = {'url': link[0], 'label': link[1]}
    if tip:
        s['tip'] = tip
    if klaar:
        s['klaar'] = klaar
    return s


def module(titel, mod, niveau, opdracht, minuten=12):
    return {'type': 'module', 'fase': 'doen', 'titel': titel, 'minuten': minuten, 'module': mod, 'niveau': niveau, 'opdracht': opdracht}


def speuren(titel, opdracht, berichten, minuten=8):
    return {'type': 'speuren', 'fase': 'doen', 'titel': titel, 'minuten': minuten, 'opdracht': opdracht, 'berichten': berichten}


def les(nr, titel, periode, kleur, leerdoelen, doelen, stappen, leerkeuzes):
    return {
        'id': f'les-{nr:02d}', 'titel': titel, 'periode': periode, 'kleur': kleur, 'minuten': 45,
        'leerdoelen': leerdoelen, 'doelen': doelen, 'stappen': stappen + [ZELFCHECK],
        'exit': {'leerkeuzes': leerkeuzes, 'vraagVolgendeLes': VRAAG},
    }


LESSEN = []

# =========================================================================== PERIODE 1
LESSEN.append(les(1, 'Wat is ICT?', P1, '--c-volt', ['21A-1', '21A-3'],
    ['uitleggen waar ICT voor staat', 'herkennen of iets ICT is', 'mijn eigen achtergrond instellen', 'vaste websites automatisch laten openen'],
    [
        bakjes('Opwarmen: ICT of niet?', 'ICT is alles met computers, software, netwerken en digitale diensten. Sleep of tik elk ding naar het goede vak.',
            ['ICT', 'Geen ICT'],
            [
                ('Je rooster bekijken in een app', 0, 'Een app op een telefoon of laptop. Dat is ICT.'),
                ('Een fiets met een gewone bel', 1, 'Een bel werkt zonder computer of netwerk. Geen ICT.'),
                ('Pinnen bij de supermarkt', 0, 'De pinautomaat praat via een netwerk met de bank. ICT dus.'),
                ('Een potlood slijpen', 1, 'Geen chip, geen software, geen netwerk.'),
                ('Een smartwatch die je stappen telt', 0, 'Een kleine computer om je pols die gegevens opslaat. ICT.'),
                ('Een papieren kaart lezen', 1, 'Papier heeft geen software. Google Maps wel.'),
                ('Een verkeerslicht dat slim op de drukte reageert', 0, 'Sensoren en software sturen het licht. Ook dat is ICT.'),
            ],
            afsluiter='ICT staat voor informatie- en communicatietechnologie. Bijna alles om je heen heeft er iets mee te maken.'),
        uitleg('Jouw digitale werkplek', [
            ('ICT is overal', 'ICT gebruik je om informatie te maken, op te slaan, te delen en te beveiligen. Op school maak je er verslagen en presentaties mee. Later heb je het in bijna elk beroep nodig.'),
            ('Een vaste werkwijze', 'Een goede kok legt eerst alles klaar. Jij richt vandaag je laptop zo in dat je minder hoeft te zoeken en minder hoeft te klikken. Dat scheelt je elke les tijd.'),
        ]),
        doe('Maak je laptop van jou', 'Zet een eigen achtergrond op je laptop. Vink elke stap af als je hem gedaan hebt.', [
            'Zoek een mooie afbeelding (bijvoorbeeld van je hobby) en sla hem op in je map Afbeeldingen.',
            'Klik met rechts op het bureaublad en kies Aan persoonlijke voorkeur aanpassen.',
            'Kies Achtergrond en daarna Bladeren. Selecteer jouw afbeelding.',
            'Bekijk het resultaat. Past het goed? Probeer anders Opvullen of Passend maken.',
        ], tip='Kies geen foto van jezelf of van iemand anders. Een landschap, dier of tekening is net zo mooi.', klaar='Je laptop is nu echt van jou.', minuten=6),
        doe('Je browser slim laten starten', 'Laat je browser bij het opstarten meteen je vier schoolwebsites openen.', [
            'Open Chrome of Edge en ga naar Instellingen.',
            'Zoek het kopje Bij opstarten en kies Een specifieke pagina of set pagina\'s openen.',
            'Voeg vier pagina\'s toe: Somtoday, je schoolmail, de website van school en OneDrive.',
            'Sluit de browser en open hem opnieuw. Gaan alle vier de tabbladen vanzelf open?',
        ], tip='Werkt het niet? Kijk of je bij Bij opstarten echt de goede optie hebt aangeklikt.', klaar='Top. Vanaf nu staat alles klaar als je je browser opent.', minuten=10),
    ],
    ['Ik weet waar ICT voor staat', 'Ik heb een eigen achtergrond ingesteld', 'Mijn browser opent nu vaste websites', 'Ik weet nog niet goed wat ICT is']))

LESSEN.append(les(2, 'Mailen en algoritmen', P1, '--c-volt', ['22B-1', '22B-2', '23B-1'],
    ['een nette mail naar een docent schrijven', 'uitleggen wat een algoritme is', 'een stappenplan in de goede volgorde zetten'],
    [
        sorteer('Opwarmen: herken de fout', 'Dit stappenplan laat een robot een penalty nemen. Eén stap staat verkeerd. Zet de stappen in de goede volgorde.',
            ['Loop naar de bal', 'Kijk waar de keeper staat', 'Kies een hoek', 'Schiet'], [0, 2, 3, 1],
            'Klopt. Een algoritme werkt alleen als de stappen in een logische volgorde staan. Eerst kijken, dan kiezen.',
            'Kun je een hoek kiezen als je nog niet weet waar de keeper staat?'),
        uitleg('Een nette mail', [
            ('Zo mail je een docent', 'Een duidelijk onderwerp. Een nette aanhef, zoals Beste meneer of Beste mevrouw. Kort en duidelijk schrijven. Afsluiten met Met vriendelijke groet en je naam en klas.'),
            ('Een algoritme', 'Een algoritme is een stappenplan, net als een recept. Ook mailen is een algoritme: open je mail, klik op Nieuwe mail, vul het adres in, schrijf een onderwerp, typ je bericht, klik op Verzenden.'),
            ('Een computer doet wat je zegt', 'Niet wat je bedoelt. Vergeet je een stap, dan gaat het mis. Daarom moet een algoritme precies, compleet en in de goede volgorde zijn.'),
        ]),
        sorteer('Het mail-algoritme', 'Zet de stappen om een mail te versturen in de goede volgorde.',
            ['Open je schoolmail', 'Klik op Nieuwe mail', 'Typ het mailadres van je docent', 'Schrijf een duidelijk onderwerp', 'Typ je bericht met aanhef en afsluiting', 'Klik op Verzenden'],
            [3, 0, 5, 1, 4, 2],
            'Precies. Zo kun je dit stappenplan aan iedereen geven en lukt het altijd.',
            'Wat moet er al open staan voordat je op Nieuwe mail kunt klikken?', fase='doen'),
        doe('Stuur je eerste nette mail', 'Stuur je docent een korte mail. Gebruik de stappen die je net in de goede volgorde hebt gezet.', [
            'Onderwerp: ICT, mijn eerste mail.',
            'Aanhef: Beste meneer of Beste mevrouw, met de achternaam van je docent.',
            'Eén of twee zinnen: wat vind je tot nu toe van ICT?',
            'Afsluiting: Met vriendelijke groet, je voornaam en je klas.',
            'Lees alles nog één keer na en klik dan op Verzenden.',
        ], tip='Geheugensteuntje: onderwerp, aanhef, bericht, groet. Begin niet met Hey of Yo.', minuten=8),
        module('Programmeer je spits', 'strafschop-script', 'starter', 'Sleep codeblokken onder elkaar zodat je spits scoort. Een computer doet precies wat jij zegt.'),
    ],
    ['Ik kan een nette mail sturen', 'Ik snap wat een algoritme is', 'Ik kan een stappenplan in de goede volgorde zetten', 'Ik heb mijn spits laten scoren']))

LESSEN.append(les(3, 'Precies is beter', P1, '--c-volt', ['22B-2', '22B-4', '21A-3'],
    ['een duidelijk en precies stappenplan schrijven', 'een herhaling en een als-dan-regel gebruiken', 'een vaste handtekening instellen in mijn mail'],
    [
        bakjes('Opwarmen: snapt een robot dit?', 'Een robot doet alleen wat er precies staat. Welke opdracht is precies genoeg?',
            ['Precies genoeg', 'Te vaag'],
            [
                ('Zet 3 stappen naar voren', 0, 'Duidelijk: hoeveel, welke kant en wat.'),
                ('Loop een stukje', 1, 'Hoe ver is een stukje? Dat weet een robot niet.'),
                ('Draai een kwartslag naar links', 0, 'Precies: hoeveel en welke kant.'),
                ('Maak het netjes', 1, 'Wat is netjes? Een robot kan daar niets mee.'),
                ('Herhaal 4 keer: zet 1 stap', 0, 'Een herhaling met een vast aantal. Helder.'),
                ('Doe wat handig is', 1, 'Een computer kan niet raden wat jij handig vindt.'),
            ],
            afsluiter='Een goed algoritme is precies. Geen woorden als ongeveer, een stukje of netjes.'),
        uitleg('Slimme bouwstenen', [
            ('Herhalen', 'Moet je iets vaak doen? Dan schrijf je het niet tien keer op. Je zegt: herhaal 10 keer. Dat heet een lus. Programmeurs gebruiken dat de hele dag.'),
            ('Als dit, dan dat', 'Soms hangt een stap ergens van af. Als de keeper links staat, schiet dan rechts. Dat heet een als-dan-regel. Zo kan een programma kiezen.'),
            ('Een sjabloon', 'Een sjabloon is een vaste tekst die je steeds opnieuw gebruikt. Een handtekening onder je mail is een voorbeeld. Dan hoef je je naam en klas niet elke keer te typen.'),
        ]),
        module('Slimmer scoren', 'strafschop-script', 'pro', 'De keeper beweegt nu mee. Gebruik herhalen en als-dan om toch te scoren.', minuten=15),
        doe('Zet een vaste handtekening in je mail', 'Stel in je schoolmail (Outlook) een handtekening in. Dan staat je naam er altijd netjes onder.', [
            'Open je schoolmail en klik op het tandwiel (Instellingen).',
            'Zoek Opstellen en beantwoorden of Handtekeningen.',
            'Maak een nieuwe handtekening: Met vriendelijke groet, je voornaam en je klas.',
            'Zet hem aan voor nieuwe berichten en klik op Opslaan.',
            'Open een nieuwe mail om te testen. Staat je handtekening eronder?',
        ], tip='Zet hier geen telefoonnummer of adres in. Je naam en klas zijn genoeg.', minuten=8),
    ],
    ['Ik kan een precies stappenplan schrijven', 'Ik heb een herhaling (lus) gebruikt', 'Ik heb een als-dan-regel gebruikt', 'Ik heb een handtekening ingesteld']))

LESSEN.append(les(4, 'Slim opslaan', P1, '--c-volt', ['21A-1', '21A-3'],
    ['Verkenner openen en mijn bestanden vinden', 'een handige bestandsnaam kiezen', 'een bestand op een goede plek opslaan'],
    [
        bakjes('Opwarmen: welke naam vind jij terug?', 'Over drie maanden zoek je je geschiedenisverslag. Welke bestandsnamen helpen je, en welke niet?',
            ['Handige naam', 'Onhandige naam'],
            [
                ('Geschiedenis_Verslag_Middeleeuwen_jan', 0, 'Vak, soort werk, onderwerp en datum. Je weet meteen wat erin zit.'),
                ('Document1', 1, 'Zo heten honderden bestanden. Je weet niet wat erin staat.'),
                ('verslag def def 2', 1, 'Welk verslag? En welke is nu echt de laatste?'),
                ('Biologie_Presentatie_Schildpadden', 0, 'Vak, soort werk en onderwerp. Top.'),
                ('abcxyz', 1, 'Zegt helemaal niets over wat erin staat.'),
                ('Engels_Woordjes_H3', 0, 'Kort en duidelijk. Vak, onderwerp en hoofdstuk.'),
            ],
            afsluiter='Een goede naam: vak, soort werk, onderwerp. Dan vind je het altijd terug.'),
        uitleg('Waar staat alles?', [
            ('Bestanden en documenten', 'Een bestand is een opgeslagen stukje digitale informatie: een foto, liedje, programma of document. Een document is een bestand dat jij kunt lezen of bewerken, zoals een Word-bestand of een pdf.'),
            ('Verkenner', 'In Verkenner (op een Mac heet het Finder) zie je al je bestanden. Je opent het snel met Windows-toets + E. Links staan Documenten, Afbeeldingen en Downloads.'),
            ('Opslaan als', 'Kies op school altijd Opslaan als. Dan kies jij zelf waar het bestand komt en hoe het heet. Sla niets op in Downloads: dat kan zomaar worden leeggemaakt.'),
        ]),
        koppel('Waar hoort het?', [
            ('Documenten', 'Hier zet je je schoolwerk, zoals verslagen.'),
            ('Afbeeldingen', 'Hier bewaar je foto\'s en plaatjes.'),
            ('Downloads', 'Hier komt alles wat je net hebt gedownload. Niet bewaren!'),
            ('Prullenbak', 'Hier blijven verwijderde bestanden nog even liggen.'),
            ('Windows-toets + E', 'Opent Verkenner in één keer.'),
            ('Opslaan als', 'Jij kiest zelf de plek en de naam van een bestand.'),
        ]),
        doe('Maak je eerste goede bestand', 'Maak een Word-document en sla het op de juiste manier op.', [
            'Open Verkenner met Windows-toets + E.',
            'Open Word en maak een nieuw leeg document. Typ er één zin in.',
            'Kies Bestand en daarna Opslaan als.',
            'Kies de map Documenten.',
            'Geef het een handige naam, bijvoorbeeld ICT_Opdracht_Opslaan, en klik op Opslaan.',
            'Zoek je bestand op in Verkenner. Kun je het vinden?',
        ], minuten=10),
    ],
    ['Ik kan Verkenner openen', 'Ik kan een handige bestandsnaam bedenken', 'Ik weet waarom ik niet in Downloads opsla', 'Ik vind opslaan nog lastig']))

LESSEN.append(les(5, 'Mappen en OneDrive', P1, '--c-volt', ['21A-1', '21A-3', '23A-3'],
    ['het verschil tussen een map en een bestand uitleggen', 'mappen maken voor mijn vakken', 'een map maken in OneDrive en daar werk opslaan'],
    [
        bakjes('Opwarmen: map of bestand?', 'Is het een map (waar dingen in zitten) of een bestand (een ding zelf)?',
            ['Map', 'Bestand'],
            [
                ('Geschiedenis', 0, 'Een vaknaam is een handige map. Daar zet je al je geschiedeniswerk in.'),
                ('Verslag_Romeinen.docx', 1, 'De .docx aan het eind zegt het al: een Word-bestand.'),
                ('vakantiefoto.jpg', 1, '.jpg is een foto. Een bestand dus.'),
                ('Afbeeldingen', 0, 'Een standaardmap van Windows.'),
                ('presentatie_biologie.pptx', 1, '.pptx is een PowerPoint-bestand.'),
                ('ICT', 0, 'Een map voor al je ICT-werk.'),
            ],
            afsluiter='Een map is een la. Een bestand is een vel papier in die la.'),
        uitleg('Overal bij je werk', [
            ('Waarom mappen?', 'Met mappen houd je je bestanden geordend. Eén map per vak. Dan zoek je nooit meer lang.'),
            ('OneDrive', 'OneDrive is een online opslagplek. Je logt in met je schoolaccount. Wat je daar opslaat, kun je thuis en op school openen. En gaat je laptop kapot, dan ben je je werk niet kwijt.'),
        ]),
        doe('Een map voor elk vak', 'Maak in Verkenner een map voor elk schoolvak.', [
            'Open Verkenner en ga naar Documenten.',
            'Klik op Nieuw en kies Map.',
            'Maak voor elk vak een map, bijvoorbeeld Nederlands, Engels, Wiskunde en ICT.',
            'Zet het bestand van vorige les (ICT_Opdracht_Opslaan) in de map ICT.',
        ], minuten=8),
        doe('Je ICT-map in OneDrive', 'Maak in OneDrive een map voor ICT. Dan kun je overal bij je werk.', [
            'Log in op je schoolmail en klik linksboven op de app-knop (negen puntjes).',
            'Kies OneDrive.',
            'Klik op Maken of uploaden en kies Map. Noem de map ICT.',
            'Kies een kleur voor je map.',
            'Upload een bestand naar je nieuwe map.',
            'Maak een schermafbeelding van je map met Windows-toets + Shift + S.',
        ], tip='Thuis kun je OneDrive ook installeren. Dan werkt het als een gewone map op je computer.', minuten=10),
    ],
    ['Ik weet het verschil tussen een map en een bestand', 'Ik heb mappen voor mijn vakken', 'Ik heb een ICT-map in OneDrive', 'Ik vind OneDrive nog lastig']))

LESSEN.append(les(6, 'Downloaden, verwijderen en sneltoetsen', P1, '--c-volt', ['23A-3', '23A-6', '21A-3'],
    ['veilig iets downloaden en installeren', 'een bestand en een programma op de goede manier verwijderen', 'de belangrijkste sneltoetsen gebruiken'],
    [
        bakjes('Opwarmen: slim of link?', 'Je gaat een programma downloaden. Wat is slim en wat is link?',
            ['Slim', 'Link'],
            [
                ('Downloaden uit de Microsoft Store of de officiële website', 0, 'Een betrouwbare bron. De kans op een virus is veel kleiner.'),
                ('Een gratis versie van een dure game van een onbekende site', 1, 'Te mooi om waar te zijn. Hier zit vaak malware in.'),
                ('Extra toolbars en apps uitvinken tijdens installeren', 0, 'Goed zo. Anders zit je browser straks vol rommel.'),
                ('Overal snel op Volgende klikken zonder te lezen', 1, 'Zo installeer je ongemerkt extra\'s die je niet wilt.'),
                ('Updates installeren als je laptop dat vraagt', 0, 'Updates dichten gaten in de beveiliging.'),
                ('Een app laten meekijken met je camera, terwijl dat niet nodig is', 1, 'Denk na: waarom zou een rekenmachine je camera nodig hebben?'),
            ],
            afsluiter='Twijfel je? Vraag het je docent of de ICT-afdeling van school.'),
        uitleg('Weg is niet altijd weg', [
            ('De Prullenbak', 'Verwijder je een bestand, dan gaat het eerst naar de Prullenbak. Per ongeluk weggegooid? Dan kun je het daar terugzetten.'),
            ('Een programma verwijderen', 'Een snelkoppeling weggooien verwijdert niet het programma. Ook de map weggooien is niet slim: een programma staat op meer plekken. Doe het goed: Start, Instellingen, Apps, Geïnstalleerde apps, drie puntjes, Verwijderen.'),
            ('Sneltoetsen', 'Met sneltoetsen werk je veel sneller. Ctrl + C is kopiëren, Ctrl + V is plakken, Ctrl + X is knippen. Knippen verplaatst iets, kopiëren maakt een extra exemplaar.'),
        ]),
        module('Volgende, Volgende, Klaar?', 'volgende-klaar', 'starter', 'Installeer drie programma\'s zonder extra rommel. Lees elk scherm voordat je op Volgende klikt.', minuten=10),
        koppel('Sneltoetsen-meester', [
            ('Ctrl + C', 'Kopiëren'),
            ('Ctrl + V', 'Plakken'),
            ('Ctrl + X', 'Knippen (verplaatsen)'),
            ('Ctrl + Z', 'Ongedaan maken'),
            ('Windows-toets + Shift + S', 'Een schermafbeelding van een stukje scherm maken'),
            ('Ctrl + Alt + Delete', 'Noodmenu als je laptop vastloopt'),
        ]),
        doe('Oefenen met je bestanden', 'Probeer het zelf in Verkenner.', [
            'Maak in je map ICT een nieuw Word-bestand met de naam Oefenen.',
            'Kopieer het met Ctrl + C en plak het in Documenten met Ctrl + V.',
            'Verwijder het bestand in Documenten.',
            'Open de Prullenbak en zet het bestand terug.',
            'Maak een schermafbeelding van je Prullenbak met Windows-toets + Shift + S.',
        ], minuten=8),
    ],
    ['Ik weet hoe ik veilig download', 'Ik kan een bestand terugzetten uit de Prullenbak', 'Ik ken de sneltoetsen voor kopiëren en plakken', 'Ik vind programma\'s verwijderen nog lastig']))

LESSEN.append(les(7, 'Slim zoeken en AI', P1, '--c-volt', ['21B-1', '21B-2', '21D-4', '22A-5'],
    ['zoektrucs gebruiken zoals aanhalingstekens, min en OR', 'uitleggen waarom ik informatie controleer', 'uitleggen wat plagiaat is', 'AI verstandig gebruiken'],
    [
        bakjes('Opwarmen: browser of zoekmachine?', 'Een browser is een programma waarmee je websites opent. Een zoekmachine is een website die webpagina\'s voor je zoekt. Wat is wat?',
            ['Browser', 'Zoekmachine'],
            [
                ('Chrome', 0, 'Een programma om websites te openen.'),
                ('Google', 1, 'Je typt een vraag en Google zoekt pagina\'s. Een zoekmachine.'),
                ('Edge', 0, 'De browser van Microsoft.'),
                ('Bing', 1, 'De zoekmachine van Microsoft.'),
                ('Safari', 0, 'De browser op een iPhone of Mac.'),
                ('DuckDuckGo', 1, 'Een zoekmachine die minder over je bijhoudt.'),
            ],
            afsluiter='Je opent een browser, en daarin gebruik je een zoekmachine.'),
        uitleg('Zoeken als een pro', [
            ('Aanhalingstekens', 'Zet je woorden tussen aanhalingstekens, zoals "I find rainbows pretty". Dan zoekt Google precies die woorden in die volgorde.'),
            ('Min en OR', 'Met een min sluit je een woord uit: suiker -recept. Met OR (in hoofdletters) zoek je het een of het ander: draw OR sketch.'),
            ('Klopt het wel?', 'Wikipedia wordt door vrijwilligers geschreven. In 2009 zetten drie scholieren een nep-recept voor Urker vispastei op Wikipedia. Twee sterrenkoks maakten het na op tv. Vergelijk dus altijd meerdere bronnen.'),
            ('AI en plagiaat', 'AI kan handig zijn, maar verzint soms dingen. Controleer wat AI zegt. En neem je tekst over van een website of AI zonder te zeggen waar het vandaan komt? Dan is dat plagiaat. Schrijf het in je eigen woorden en noem je bron.'),
        ], minuten=5),
        koppel('Welke truc past?', [
            ('"Vincent van Gogh"', 'Zoekt precies deze naam, in deze volgorde.'),
            ('Vincent van Gogh -school', 'Laat resultaten met het woord school weg.'),
            ('draw OR sketch', 'Zoekt pagina\'s met het ene óf het andere woord.'),
            ('Squidward Tentacles', 'De Engelse naam geeft veel meer resultaten.'),
            ('Bron noemen', 'Zo laat je zien waar je informatie vandaan komt.'),
            ('Plagiaat', 'Werk van een ander of AI inleveren als je eigen werk.'),
        ], minuten=5),
        doe('Zoekmissie: een tweedehands vondst', 'Je docent zoekt een goedkope mountainbike óf een piano, tweedehands, niet verder dan 25 km van school. Gebruik je zoektrucs.', [
            'Kies: mountainbike of piano.',
            'Bedenk goede zoekwoorden. Gebruik minstens één truc: aanhalingstekens, min of OR.',
            'Vergelijk minstens drie aanbiedingen.',
            'Kies de beste en zet de link in een Word-document in je map ICT.',
            'Schrijf erbij welke zoekwoorden je hebt gebruikt en waarom deze de beste is.',
        ], link=('https://www.google.com', 'Open Google'), tip='Koop niets en neem geen contact op met verkopers. Het is alleen een zoekoefening.', minuten=12),
    ],
    ['Ik kan zoektrucs gebruiken', 'Ik weet waarom ik bronnen vergelijk', 'Ik weet wat plagiaat is', 'Ik wil meer weten over AI']))

# =========================================================================== PERIODE 2
LESSEN.append(les(8, 'Het internet: een netwerk van netwerken', P2, '--c-cyan', ['21A-1', '21A-2', '23C-4'],
    ['uitleggen dat het internet een netwerk van netwerken is', 'het verschil tussen internet en het World Wide Web uitleggen', 'vertellen hoe en waar het internet is ontstaan', 'uitleggen hoe internet andere werelddelen bereikt'],
    [
        sorteer('Opwarmen: van 1957 tot nu', 'Zet deze gebeurtenissen op volgorde, van oud naar nieuw.',
            ['1957: de Sovjet-Unie schiet de Spoetnik de ruimte in', '1969: vier universiteiten in de VS worden verbonden (ARPANET)', '1988: Nederland is als eerste land in Europa aangesloten', '1991: Tim Berners-Lee maakt het World Wide Web'],
            [2, 0, 3, 1],
            'Goed. Eerst kwam het internet (1969), pas daarna het World Wide Web (1991). Het zijn dus twee verschillende dingen.',
            'Kijk naar de jaartallen. Welke is het kleinst?'),
        uitleg('Wat is het internet?', [
            ('Een netwerk van netwerken', 'Jouw huis, de school, je provider en de servers van Google en TikTok hebben allemaal een eigen netwerk. Al die netwerken zijn met elkaar verbonden. Samen vormen ze het internet. Het is van niemand.'),
            ('Internet is niet het www', 'Het internet is het wegennet. Het World Wide Web is één soort verkeer op die wegen: de websites in je browser. Ook mail, games en videobellen rijden over het internet.'),
            ('Robuust', 'Er zijn heel veel routes. Gaat er één kapot, dan kiest je bericht een andere weg. Leuk weetje: het allereerste bericht moest LOGIN zijn, maar na LO crashte het systeem.'),
            ('Onder de zee', 'Bijna al het internetverkeer tussen werelddelen (99%) gaat door zeekabels op de bodem van de oceaan, niet via satellieten. Er liggen er meer dan 500. Websites staan in datacenters, bijvoorbeeld in de Eemshaven in Groningen.'),
        ], minuten=5),
        bakjes('Internet of website?', 'Alles hieronder gebruikt internet. Maar is het ook een website in je browser (het World Wide Web)?',
            ['Website (www)', 'Wel internet, geen website'],
            [
                ('Een website over dieren bekijken in Chrome', 0, 'Een website in je browser. Dat is het World Wide Web.'),
                ('Een WhatsApp-bericht sturen', 1, 'WhatsApp is een app. Die gebruikt internet, maar is geen website.'),
                ('Fortnite online spelen', 1, 'Een game praat via internet met servers, maar het is geen website.'),
                ('Het nieuws lezen op nos.nl', 0, 'nos.nl open je in je browser. Dus www.'),
                ('Videobellen in Teams', 1, 'Teams gebruikt internet, maar videobellen is geen website.'),
                ('Iets opzoeken op Wikipedia', 0, 'Wikipedia is een website. Dat is www.'),
            ], fase='doen'),
        doe('Zeekabel-speurtocht', 'Ga op de wereldkaart van zeekabels op onderzoek. Vink af wat je gevonden hebt.', [
            'Zoom in op Nederland. Waar komen kabels aan land? Noem er twee.',
            'Klik op twee kabels. Met welke landen verbinden ze Nederland?',
            'Zoek de langste kabel die je kunt vinden. Van waar naar waar loopt hij?',
            'In welke oceaan liggen de meeste kabels? Bedenk waarom.',
        ], link=('https://www.submarinecablemap.com', 'submarinecablemap.com'), tip='Schrijf je antwoorden in je werkboek bij opdracht 1.4.', klaar='Mooi gespeurd. Nu weet je hoe jouw filmpje de oceaan over komt.', minuten=10),
    ],
    ['Ik snap dat internet een netwerk van netwerken is', 'Ik weet het verschil tussen internet en www', 'Ik weet hoe internet andere werelddelen bereikt', 'Ik vind de geschiedenis van internet nog lastig']))


def les_09():
    """De reis van een pakketje (was les-02)."""
    return les(9, 'De reis van een pakketje', P2, '--c-cyan', ['21A-1', '21A-2', '23A-3'],
        ['uitleggen wat een IP-adres en DNS zijn', 'uitleggen waarom berichten in pakketjes worden verstuurd',
         'de route van een pakketje beschrijven, van jouw laptop naar een server', 'uitleggen wat een router, switch, firewall, proxyserver en modem doen'],
        [
            sorteer('Opwarmen: de route', 'Zet de stations op volgorde, van jouw laptop op school naar de server van Google.',
                ['Jouw laptop', 'Switch', 'Router', 'Proxyserver', 'Firewall van school', 'Modem', 'Internet', 'Server van Google'],
                [3, 0, 6, 1, 7, 4, 2, 5],
                'Goed. Eerst het netwerk van school (switch, router, proxy, firewall), dan de modem naar buiten, en dan het grote internet.',
                'Begin bij jezelf. Wat verbindt alle laptops in dit lokaal met elkaar?', minuten=5),
            uitleg('Van naam naar adres', [
                ('Computers houden van nummers', 'Jij typt google.nl. Maar computers werken met nummers. Elk apparaat op internet heeft een eigen nummer: een IP-adres. Dat is het huisadres van een apparaat.'),
                ('De DNS zoekt het nummer op', 'De DNS werkt als de contacten in je telefoon. Jij kiest een naam, de DNS zoekt het nummer erbij. Probeer het hieronder.', 'dns'),
            ]),
            uitleg('Alles gaat in pakketjes', [
                ('Knippen in stukjes', 'Een foto of filmpje wordt niet in één keer verstuurd. Je laptop knipt alles in kleine pakketjes. Op elk pakketje staat het IP-adres van de afzender en van de ontvanger, en een volgnummer.', 'pakketjes'),
                ('Elk pakketje zijn eigen weg', 'Pakketjes kunnen allemaal een andere route nemen. De ontvanger zet ze weer in de goede volgorde. Mist er één? Dan vraagt hij dat pakketje opnieuw aan.'),
                ('Slimme apparaten', 'Niet alleen laptops zitten op internet. Ook een slimme deurbel, een thermostaat of een smartwatch. Dat heet het Internet of Things. Handig, maar ze verzamelen ook veel gegevens over jou.'),
            ]),
            koppel('Wie doet wat?', [
                ('IP-adres', 'Het huisadres van een apparaat op internet.'),
                ('DNS', 'Zoekt op welk IP-adres bij een websitenaam hoort.'),
                ('Switch', 'Verbindt de apparaten binnen één netwerk, bijvoorbeeld alle laptops in dit lokaal.'),
                ('Router', 'Verbindt verschillende netwerken en kiest de beste route.'),
                ('Proxyserver', 'Controleert op school welke websites wel en niet mogen.'),
                ('Firewall', 'De poortwachter: houdt gevaarlijk verkeer tegen.'),
                ('Modem', 'Zet het signaal om, zodat het over de kabel van de provider kan.'),
                ('Server', 'Computer die websites en apps bewaart en terugstuurt.'),
            ], minuten=6),
            module('Bouw de route', 'pakketpost', 'starter', 'Mila vraagt op school: hoe oud kan een schildpad worden? Bouw de route van haar pakketje naar de server van Google.', minuten=8),
            module('Pakketjes-detective', 'pakketpost', 'pro', 'Niet elk pakketje komt aan. Lees de zaak, kijk naar de route en wijs aan waar het misgaat.', minuten=10),
        ],
        ['Ik snap wat een IP-adres en DNS zijn', 'Ik weet waarom alles in pakketjes gaat', 'Ik kan de route van een pakketje uitleggen', 'Ik weet wat een firewall en proxy doen'])


LESSEN.append(les_09())

LESSEN.append(les(10, 'Malware: software die schade wil doen', P2, '--c-coral', ['23A-6', '23A-3', '23A-2'],
    ['uitleggen wat malware is', 'vier soorten malware noemen', 'vertellen hoe ik mijn computer bescherm'],
    [
        bakjes('Opwarmen: veilig of riskant?', 'Wat doe je wel en wat beter niet?',
            ['Veilig', 'Riskant'],
            [
                ('Een bijlage openen die je niet verwacht, van iemand die je kent', 1, 'Ook een bekende kan gehackt zijn. Klopt het niet? Vraag het eerst na.'),
                ('Windows-updates meteen installeren', 0, 'Updates repareren zwakke plekken die malware gebruikt.'),
                ('Een gratis spelletje downloaden van een onbekende site', 1, 'Een klassieke truc: iets leuks met malware erin.'),
                ('De virusscanner van Windows aan laten staan', 0, 'Windows heeft er al één. Laat hem zijn werk doen.'),
                ('Een bestand openen dat eindigt op .exe of .vbs uit een mail', 1, 'Dat zijn programma\'s, geen foto of tekst. Pas op.'),
                ('Alleen apps uit de officiële store halen', 0, 'Die worden gecontroleerd. Veel veiliger.'),
            ]),
        uitleg('Soorten malware', [
            ('Wat is malware?', 'Malware is software die schade wil doen. Het komt binnen via een download, een bijlage of een link. Vaak doet het zich voor als iets leuks.'),
            ('Virus en worm', 'Een virus verstopt zich in een ander bestand. Open je dat, dan gaat het aan het werk. Een worm verspreidt zichzelf, bijvoorbeeld door zichzelf naar al je contacten te mailen.'),
            ('Trojaans paard en ransomware', 'Een Trojaans paard lijkt onschuldig, maar zet stiekem de deur open voor een hacker. Ransomware zet al je bestanden op slot en vraagt geld.'),
            ('Spyware en bots', 'Spyware kijkt mee met wat je typt, zoals wachtwoorden. Een bot wacht op opdrachten van criminelen. Duizenden bots samen kunnen een website platleggen: een DDoS-aanval.'),
        ], minuten=5),
        koppel('Herken de malware', [
            ('Virus', 'Verstopt zich in een bestand en gaat aan het werk als je dat opent.'),
            ('Worm', 'Verspreidt zichzelf, zonder dat jij iets doet.'),
            ('Trojaans paard', 'Lijkt een gratis spel, maar opent stiekem de deur voor een hacker.'),
            ('Ransomware', 'Zet je bestanden op slot en vraagt losgeld.'),
            ('Spyware', 'Kijkt mee met wat je typt.'),
            ('Bot', 'Wacht op opdrachten van buitenaf, samen met duizenden anderen.'),
        ]),
        uitleg('De ILOVEYOU-zaak', [
            ('4 mei 2000, Manilla', 'Er komt een mail binnen met als onderwerp ILOVEYOU, van iemand die je kent. In de bijlage: LOVE-LETTER-FOR-YOU.TXT.vbs. Wie hem opent, merkt niets. Maar de computer stuurt dezelfde mail naar iedereen in het adresboek en maakt foto\'s en muziek kapot.'),
            ('Waarom werkte het zo goed?', 'De mail kwam van een bekende, en wie wil er nu geen liefdesbrief? Het bestand leek een tekstbestand (.TXT), maar eindigde op .vbs: een programma. Binnen een paar dagen waren miljoenen computers besmet.'),
            ('Jouw beurt', 'Maak opdracht 3.1 in je werkboek. Welke twee soorten malware zaten erin? Tip: het verspreidde zichzelf én deed zich voor als iets onschuldigs.'),
        ], fase='doen', minuten=8),
    ],
    ['Ik weet wat malware is', 'Ik kan vier soorten malware noemen', 'Ik weet hoe ik mijn laptop bescherm', 'Ik haal de soorten malware nog door elkaar']))

LESSEN.append(les(11, 'Phishing: echt of nep?', P2, '--c-coral', ['23A-5', '23A-2', '21B-2'],
    ['een phishingbericht herkennen aan minstens drie kenmerken', 'vertellen wat ik doe als ik toch op een nep-link heb geklikt'],
    [
        bakjes('Opwarmen: alarmbel of niet?', 'Welke zinnen laten bij jou een alarmbel afgaan?',
            ['Alarmbel', 'Gewoon'],
            [
                ('Binnen 24 uur, anders wordt je account verwijderd!', 0, 'Haast en dreiging. Oplichters willen dat je niet nadenkt.'),
                ('Je hebt 10.000 gratis V-Bucks gewonnen!', 0, 'Te mooi om waar te zijn.'),
                ('Morgen valt het 3e uur uit, kijk in Somtoday.', 1, 'Geen link, geen haast, geen geld. Je kunt het zelf controleren.'),
                ('Stuur me de code die je net per sms kreeg.', 0, 'Een code deel je nooit. Daarmee nemen ze je account over.'),
                ('Beste klant, log hier in om je gegevens te controleren.', 0, 'Een vreemde aanhef en een inloglink. Klassieke phishing.'),
                ('Zullen we zaterdag om 2 uur afspreken bij het veld?', 1, 'Een gewoon bericht van iemand die je kent.'),
            ]),
        uitleg('Vissen naar je gegevens', [
            ('Wat is phishing?', 'Een oplichter wil je wachtwoord, inlogcode of geld. Hij stuurt een nepbericht via mail, sms, WhatsApp of DM, met een link naar een nepwebsite die er precies zo uitziet als de echte.'),
            ('Vijf kenmerken', 'Haast of dreiging. Te mooi om waar te zijn. Een vreemde afzender. Je moet inloggen of een code sturen. Taalfouten of een rare aanhef, zoals Beste klant.'),
            ('Oeps, geklikt?', 'Geen paniek. Verander meteen je wachtwoord, ook op andere sites waar je hetzelfde gebruikt. Zet tweestapsverificatie aan. Vertel het aan een volwassene of de ICT-afdeling.'),
        ]),
        speuren('Echt of nep?', 'Lees elk bericht. Tik op alles wat je verdacht vindt. Kies daarna: echt of nep?', [
            {'kanaal': 'sms', 'van': '+44 7700 900123', 'vanUitleg': 'Een buitenlands nummer voor een Nederlands pakketje. Vreemd.',
             'tekst': 'Je pakket kon niet worden bezorgd. Betaal [[binnen 12 uur|Haast. Je moet snel handelen zonder na te denken.]] [[€1,99 bezorgkosten|Een klein bedrag, zodat je minder snel twijfelt. Maar ze willen je bankgegevens.]] via [[bezorg-pakket-nl.info|Geen echte website van een bezorger. Let op de rare naam.]] anders gaat het retour.',
             'nep': True, 'uitleg': 'Nep. Een buitenlands nummer, haast, een vreemde link en geld. Een echte bezorger stuurt je naar zijn eigen app of website.'},
            {'kanaal': 'whatsapp', 'van': 'Onbekend nummer', 'vanUitleg': 'Een onbekend nummer dat zegt dat het je kind is.',
             'tekst': 'Hoi mam, [[mijn telefoon is kapot, dit is mijn nieuwe nummer|De bekende vriend-in-nood-truc. Zo verklaart de oplichter het onbekende nummer.]]. Kun je [[snel €350 overmaken|Haast en geld. Twee alarmbellen tegelijk.]]? Ik leg het straks uit. [[Niet bellen want mijn microfoon doet het niet|Ze willen niet dat je belt, want dan hoor je dat het een ander is.]].',
             'nep': True, 'uitleg': 'Nep. Dit heet de vriend-in-nood-fraude. Bel altijd het oude nummer om te checken.'},
            {'kanaal': 'teams', 'van': 'Je mentor', 'vanUitleg': 'Een bekende afzender, in de schoolomgeving waar je mentor altijd berichten stuurt.',
             'tekst': 'Hoi allemaal, morgen vallen het 3e en 4e uur uit. Kijk in Somtoday voor het nieuwe rooster. Groetjes, je mentor',
             'nep': False, 'uitleg': 'Echt. Geen link, geen haast, geen geld of code. En je kunt het zelf controleren in Somtoday.'},
            {'kanaal': 'mail', 'van': 'prijzen@pixellegends-giveaway.co', 'vanUitleg': 'Een vreemd adres dat eindigt op .co in plaats van de echte website van de game.', 'onderwerp': 'GEFELICITEERD!! Je hebt 5.000 GemCoins gewonnen',
             'tekst': '[[Beste Speler|Een algemene aanhef. Ze weten je naam niet.]], uit alle gamers van jouw school ben JIJ geselecteerd! [[Log binnen 48 uur in|Haast. Je moet snel zijn.]] met je game-account via de link hieronder om je [[gratis GemCoins|Te mooi om waar te zijn.]] op te halen.',
             'nep': True, 'uitleg': 'Nep. Een rare afzender, een algemene aanhef, haast en iets gratis. Ze willen je inloggegevens.'},
        ], minuten=10),
        sorteer('Oeps, ik heb geklikt!', 'Je hebt op een nep-link geklikt en je wachtwoord ingevuld. Zet de stappen in de beste volgorde.',
            ['Verander meteen je wachtwoord', 'Verander het ook op andere sites waar je hetzelfde wachtwoord gebruikt', 'Zet tweestapsverificatie aan', 'Vertel het aan een volwassene of de ICT-afdeling'],
            [2, 0, 3, 1],
            'Goed zo. Eerst de deur op slot (nieuw wachtwoord), dan de andere deuren, dan een extra slot, en dan hulp vragen.',
            'Wat moet het allereerst gebeuren, zodat de oplichter er niet meer in kan?', fase='doen'),
    ],
    ['Ik kan phishing herkennen aan drie kenmerken', 'Ik weet wat ik doe als ik op een nep-link klik', 'Ik vind sommige berichten nog lastig te beoordelen', 'Ik weet wat tweestapsverificatie is']))

LESSEN.append(les(12, 'Wachtwoorden en je digitale voetafdruk', P2, '--c-violet', ['23A-1', '23A-3', '23B-4', '23A-5'],
    ['een sterke wachtzin maken', 'uitleggen wat tweestapsverificatie is', 'uitleggen wat mijn digitale voetafdruk is', 'een nepprofiel (catfish) herkennen'],
    [
        sorteer('Opwarmen: van zwak naar sterk', 'Hackers proberen miljarden wachtwoorden per seconde. Zet deze van zwak (boven) naar sterk (onder).',
            ['qwerty', 'Sanne2013', 'P@ssw0rd!', 'olifant-pizza-wolk-trampoline'],
            [2, 3, 0, 1],
            'Precies. Lengte is het belangrijkst. Een wachtzin van vier woorden is veel sterker dan een kort wachtwoord met tekens.',
            'Kijk vooral naar de lengte. Welke is het langst?'),
        uitleg('Maak het hackers moeilijk', [
            ('Probeer het zelf', 'Typ hieronder een verzonnen wachtwoord. Gebruik niet je echte! Kijk hoe lang een computer erover doet om het te kraken.', 'kraak'),
            ('Jij bent de hacker', 'Imme heeft een openbaar account. Ze is jarig in 2008, haar hond heet Bobby en ze is fan van Donar. Haar wachtwoord? Bobby2008. Gebruik dus nooit je naam, huisdier, verjaardag of club.'),
            ('Tweestapsverificatie', 'Een extra slot. Je hebt twee dingen nodig: je wachtwoord (iets wat je weet) en een code op je telefoon (iets wat je hebt). Heeft een hacker je wachtwoord, dan komt hij er nog steeds niet in.'),
        ], minuten=6),
        uitleg('Je digitale voetafdruk', [
            ('Sporen', 'Alles wat je online doet, laat sporen achter: foto\'s, likes, reacties, zoekopdrachten. Iets weghalen lukt vaak niet meer: iemand kan al een screenshot hebben. Vraag jezelf af: wil ik dat dit over vijf jaar nog te vinden is?'),
            ('Wat verraadt een foto?', 'Een straatnaambord, je huisnummer, je schooltrui of de locatie die je telefoon in de foto opslaat. Zet je profiel op privé en deel geen adres, telefoonnummer of school.'),
            ('Datalek', 'Ook als jij voorzichtig bent, kan een bedrijf gehackt worden. Dat heet een datalek. Daarom: gebruik nooit overal hetzelfde wachtwoord.'),
        ]),
        speuren('Echt profiel of catfish?', 'Een catfish doet zich online voor als iemand anders. Tik op de aanwijzingen en kies: echt of nep?', [
            {'kanaal': 'dm', 'van': 'daan_2012', 'vanUitleg': 'Account van 2 dagen oud, 0 berichten en 3 volgers. Een splinternieuw profiel.',
             'tekst': 'Hoi! [[Je lijkt me echt leuk|Overdreven complimenten van iemand die je niet kent.]]. [[Zullen we verder praten op Snapchat?|Hij wil snel naar een andere app, waar berichten verdwijnen.]] [[Niet tegen je ouders zeggen hè|Geheimhouding. Dit is de grootste alarmbel.]], die snappen dat toch niet.',
             'nep': True, 'uitleg': 'Nep. Een nieuw account, snel naar een andere app en geheimhouding. Blokkeer en meld het, en vertel het aan een volwassene.'},
            {'kanaal': 'dm', 'van': 'Juf Esra (voetbalclub)', 'vanUitleg': 'Je trainer, die je in het echt kent en die al lang in de teamgroep zit.',
             'tekst': 'Hoi allemaal, de training van woensdag gaat door. Neem een bidon mee, het wordt warm. Tot dan!',
             'nep': False, 'uitleg': 'Echt. Je kent haar in het echt, ze vraagt niets geks en er is geen geheimhouding.'},
        ], minuten=6),
    ],
    ['Ik kan een sterke wachtzin maken', 'Ik weet wat tweestapsverificatie is', 'Ik weet wat mijn digitale voetafdruk is', 'Ik kan een catfish herkennen']))

LESSEN.append(les(13, 'Online gedrag en cyberpesten', P2, '--c-violet', ['23B-1', '23A-5', '23B-3', '22A-5'],
    ['uitleggen wat cyberpesten is en waarom het zo hard aankomt', 'vertellen wat ik kan doen als omstander', 'vertellen wat ik doe als ik zelf online gepest word'],
    [
        bakjes('Opwarmen: oké of niet oké?', 'Achter elk scherm zit een mens. Wat vind jij oké online?',
            ['Oké', 'Niet oké'],
            [
                ('Een grappige foto van een klasgenoot delen zonder te vragen', 1, 'Zonder toestemming mag dat niet. Iedereen heeft rechten op zijn eigen foto (portretrecht).'),
                ('Tot 10 tellen voordat je reageert op iets dat je boos maakt', 0, 'Slim. Zo stuur je niets waar je later spijt van hebt.'),
                ('Een bericht checken voordat je het doorstuurt', 0, 'Goed. Zo help je niet mee nepnieuws te verspreiden.'),
                ('Iemand uit de groepsapp gooien om hem te pesten', 1, 'Buitensluiten is ook pesten.'),
                ('Een kwetsend filmpje doorsturen omdat iedereen het doet', 1, 'Wie doorstuurt, doet mee. Je bent dan een meeloper.'),
                ('Een vriend een berichtje sturen als je ziet dat hij gepest wordt', 0, 'Zo laat je zien dat hij er niet alleen voor staat.'),
            ]),
        uitleg('Cyberpesten', [
            ('Wat is het?', 'Pesten via internet of je telefoon: gemene berichten, iemand buitensluiten uit een groepsapp, bewerkte foto\'s delen of iemand belachelijk maken in een game.'),
            ('Waarom zo hard?', 'Het gaat 24 uur per dag door, ook thuis. Er kijken veel meer mensen mee. Berichten blijven bestaan en worden steeds weer gedeeld. En de dader voelt zich soms anoniem.'),
            ('Iedereen heeft een rol', 'De pester begint. Het slachtoffer is nooit de schuldige. Een meeloper doet mee of lacht. Een omstander ziet het gebeuren en kan juist het verschil maken.'),
        ]),
        bakjes('De klassenapp', 'Mats stuurt een bewerkte foto van Sam met een gemene tekst. Noor reageert met drie lachende emoji\'s. Daan stuurt de foto door naar zijn voetbalteam. Jij en twintig anderen lezen het en zeggen niets. Welke rol heeft iedereen?',
            ['Pester', 'Slachtoffer', 'Meeloper', 'Omstander'],
            [
                ('Mats', 0, 'Mats begint met pesten. Hij is de pester.'),
                ('Sam', 1, 'Sam wordt gepest en is nooit de schuldige.'),
                ('Noor', 2, 'Meelachen moedigt de pester aan. Noor is een meeloper.'),
                ('Daan', 2, 'Doorsturen is meedoen. Daan is een meeloper, en het mag niet eens van de wet.'),
                ('Jij en de twintig anderen', 3, 'Omstanders. Juist jullie kunnen het verschil maken.'),
            ], fase='doen', minuten=6),
        sorteer('Als het jou overkomt', 'Word je zelf online gepest? Je bent nooit de schuldige. Zet de stappen in een logische volgorde.',
            ['Reageer niet terug: dat is wat de pester wil', 'Maak screenshots van de berichten als bewijs', 'Blokkeer de pester en meld het account bij de app', 'Vertel het aan iemand die je vertrouwt'],
            [2, 3, 1, 0],
            'Goed. En onthoud: je kunt altijd terecht bij je mentor, de vertrouwenspersoon op school of de Kindertelefoon (0800-0432, gratis).',
            'Als je eerst blokkeert, kun je dan nog screenshots maken?', fase='doen'),
    ],
    ['Ik weet wat cyberpesten is', 'Ik weet wat ik kan doen als omstander', 'Ik weet wat ik doe als ik gepest word', 'Ik wil hier graag nog over praten']))

LESSEN.append(les(14, 'Gamen, schermtijd en slimme trucs', P2, '--c-amber', ['21B-4', '23B-2', '23B-3'],
    ['vertellen met welke trucs apps en games me vasthouden', 'signalen van een verslaving herkennen', 'een eigen plan maken voor mijn schermtijd'],
    [
        bakjes('Opwarmen: hobby of probleem?', 'Veel gamen is niet meteen een verslaving. Het wordt een probleem als je scherm de baas is over jou. Wat past waarbij?',
            ['Gewoon een hobby', 'Signaal om op te letten'],
            [
                ('Je speelt een uur en stopt als je moet eten', 0, 'Jij bepaalt wanneer je stopt. Prima.'),
                ('Je bent vaak veel langer bezig dan je van plan was', 1, 'Dat is een signaal. Het scherm bepaalt, niet jij.'),
                ('Je slaap of huiswerk schiet erbij in', 1, 'Als andere dingen eronder lijden, is het tijd om op te letten.'),
                ('Je gamet met vrienden in het weekend', 0, 'Samen spelen is gezellig en sociaal.'),
                ('Je wordt boos als je moet stoppen', 1, 'Een duidelijk signaal.'),
                ('Je telefoon ligt \'s nachts naast je bed', 1, 'Meldingen houden je wakker. Leg hem buiten je kamer.'),
            ]),
        uitleg('Waarom is stoppen zo moeilijk?', [
            ('Jouw tijd is geld', 'Apps en games verdienen geld aan jouw tijd en aandacht. Daarom zitten er slimme trucs in die je vasthouden.'),
            ('De trucs', 'Eindeloos scrollen: er komt altijd nog een filmpje. Autoplay: de volgende video start vanzelf. Streaks: je wilt je reeks niet kwijt. Meldingen: een pling lokt je terug. Lootboxes: je weet niet wat je krijgt, net als bij een gokkast.'),
            ('Ook hier', 'Ook dit platform heeft kisten en een arcade. Daarom gaat de arcade pas open als je klaar bent met de les, en duurt een rondje maar kort. Zo blijf jij de baas.'),
        ]),
        koppel('Truc-scanner', [
            ('Eindeloos scrollen', 'Er is geen einde waar je vanzelf stopt.'),
            ('Autoplay', 'De volgende aflevering begint vanzelf.'),
            ('Streak', 'Je moet elke dag terugkomen, anders ben je je reeks kwijt.'),
            ('Melding', 'Een pling op je scherm lokt je terug naar de app.'),
            ('Lootbox', 'Een verrassingsbeloning, net als een gokkast.'),
            ('Schermtijd', 'De tijd die je per dag op een scherm doorbrengt.'),
        ]),
        doe('Mijn schermplan', 'Maak je eigen plan voor de komende week. Dit is alleen voor jezelf, niemand ziet wat je kiest.', [
            'Ik heb twee trucs gekozen die ik bij mezelf herken.',
            'Ik heb twee dingen gekozen om te proberen, bijvoorbeeld meldingen uit, telefoon \'s nachts buiten mijn kamer, eerst huiswerk of een app-limiet.',
            'Ik heb mijn plan opgeschreven in mijn werkboek bij opdracht 6.4.',
            'Ik kijk thuis bij Instellingen hoeveel schermtijd ik echt heb.',
        ], tip='Een plan werkt het best als het klein en concreet is. Liever één ding echt doen dan vier dingen half.', minuten=5),
    ],
    ['Ik ken de trucs van apps en games', 'Ik herken signalen van een verslaving', 'Ik heb een plan voor mijn schermtijd', 'Ik wil meer weten over mijn eigen schermtijd']))


def main():
    helpers = {k: globals()[k] for k in ('les', 'bakjes', 'sorteer', 'uitleg', 'koppel', 'doe', 'module')}
    LESSEN.extend(runpy.run_path(str(ROOT / 'tools' / 'lessen-periode-34.py'), init_globals=helpers)['LESSEN'])
    for l in LESSEN:
        (OUT / f"{l['id']}.json").write_text(json.dumps(l, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    rows = '\n'.join(f"  {{ id: '{l['id']}', titel: {json.dumps(l['titel'], ensure_ascii=False)}, periode: {l['periode'][8]}, stappen: {len(l['stappen'])} }}," for l in LESSEN)
    (OUT / 'index.js').write_text(
        "// Lijst van beschikbare lessen (voor het beheerderspaneel en het startscherm).\n"
        "// Voeg een regel toe bij elk nieuw les-XX.json; `stappen` = aantal stappen in dat bestand.\n"
        "// Hoe je zelf een les maakt: zie docs/lessen-maken.md. De bron is tools/lessen-bron.py.\n"
        f"export const LESSEN = [\n{rows}\n];\n", encoding='utf-8')
    print(f'{len(LESSEN)} lessen geschreven')


if __name__ == '__main__':
    main()
