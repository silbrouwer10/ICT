# Privacy en pseudonimisering — notitie voor docent en FG

## Wat het platform opslaat

| Gegeven | Waarom |
| --- | --- |
| Klascode (bijv. H1A) en schooljaar | Leerlingen groeperen, live pauze per klas |
| Schuilnaam (bijv. NeonVos) | Inloggen en voortgang tonen |
| Inlogcode van 3 cijfers en twee plaatjes (per leerling) | Inloggen zonder wachtwoord. De docent kan ze zien om kaartjes te printen |
| Status (actief / geblokkeerd / gearchiveerd) | Toegang beheren |
| XP, munten, badges, streak, gekozen figuur en verzamelde items | Motivatie in het platform |
| Voortgang per module en niveau | Zien waar leerlingen vastlopen |
| Antwoord op een live stelling (getal 0 tot 100) | Stip op het bord, zonder naam. Wordt gewist als de docent de stelling stopt of een nieuwe start |
| Plek in het platform tijdens de les: één regel per leerling met les, stap of spel, tijdstip en of er hulp is gevraagd | Lesoverzicht. Alleen zolang de docent *Volg deze les* aan heeft (hooguit twee uur). De regel wordt steeds overschreven, dus er ontstaat geen geschiedenis. Stoppen wist alles meteen |
| Links die de docent deelt (adres, naam, klas) | Alleen zichtbaar voor ingelogde leerlingen van die klas. Wie klikt, wordt niet bewaard |
| Duels: twee schuilnamen en twee scores | Samen spelen. Na een dag gewist |
| Dagmissies van vandaag | Elke dag drie nieuwe doelen. Alleen de laatste dag blijft staan |
| Logboek van beheeracties (tijd, soort actie, klas of schuilnaam) | Nagaan wat er in het beheer is gebeurd |
| Feedback over het platform: soort, tekst (hooguit 500 tekens), pagina, soort apparaat, en bij een ingelogde leerling de schuilnaam | Het platform gericht verbeteren. Na een jaar gewist, of eerder als je de feedback of de leerling verwijdert |
| Exit-tickets (score 1–5, twee korte tekstregels) | Lesevaluatie |

Niet opgeslagen: echte namen, e-mailadressen, geboortedata, foto's, trackers of advertenties. Om het raden van codes af te remmen, bewaart de database bij een foute code een tijdstip en een hash van het netwerkadres met een dagzout. Die rijen worden na een uur verwijderd.

## Meekijken tijdens de les

Het lesoverzicht laat zien waar een leerling is, niet wat die typt, aanklikt of fout doet. Het werkt alleen op dit platform; andere tabbladen of programma's zijn niet zichtbaar. Leerlingen zien bovenin de knop *Hulp vragen* zolang het aanstaat, en de privacy-uitleg vertelt erover. "Loopt misschien vast" is een signaal om even langs te lopen, geen beoordeling. Leg dit voor aan de FG of privacycoördinator als dat op jullie school gebruikelijk is, want het is meer dan de vaste lijst met voortgang.

## Feedback in een vrij tekstveld

In een vrij tekstveld kan een leerling toch iets persoonlijks typen. Het venster vraagt daarom om geen namen te gebruiken en zegt dat de docent de schuilnaam ziet. De database haalt e-mailadressen en telefoonnummers uit de tekst voordat die wordt opgeslagen. Namen herkent de computer niet betrouwbaar. Zie je er een, verwijder dan die feedback in het tabblad *Feedback*. Wie niet is ingelogd, stuurt feedback zonder afzender. Er wordt dan ook geen netwerkadres bewaard. Een leerling ziet de eigen feedback terug bij *Privacy*.

## Inloggen: code met twee plaatjes

Een code van 3 cijfers alleen is te raden: met 100 leerlingen is ongeveer 1 op 9 gokken raak. Daarom hoort er bij elke code een paar plaatjes. Dat is snel voor leerlingen en maakt gokken ruim honderd keer moeilijker. De plaatjes kun je uitzetten onder *Beveiliging*; dan geldt weer alleen de code. Na te veel foute pogingen moet een netwerk even wachten. Kaartje kwijt of misbruik? Geef met *Nieuwe code* een nieuw kaartje; het oude werkt dan meteen niet meer.

## Je eigen account

Het docentaccount is het belangrijkste slot. Zet onder *Beveiliging* de tweede stap aan: na je wachtwoord vul je een code uit een app op je telefoon in. De database controleert die stap zelf, dus alleen een gelekt wachtwoord is niet genoeg. Het docentscherm logt vanzelf uit en vergeet je sessie als je de browser sluit.

## Einde van het schooljaar

Met *Klassen → Schooljaar afsluiten* kies je per leerling: doorzetten naar een nieuwe klas of verwijderen. Verwijderen wist alles van die leerling. Wie doorgaat, houdt schuilnaam, figuur, XP en badges. Exit-tickets van het oude jaar wis je daarbij standaard. Werk daarna je eigen koppeltabel bij.

## Lootboxes

Munten verdien je alleen door te spelen (1 munt per XP) en met exit-tickets (25 per les). Munten zijn niet te kopen, niet in te wisselen en hebben geen waarde buiten het platform. De kansen per zeldzaamheid staan open op het lootbox-scherm, de server trekt (niet de browser), en zolang er nog iets te winnen is krijg je nooit een dubbel item. Er is geen echt geld bij betrokken. Lettertypes en iconen worden zelf gehost; er gaan geen verzoeken naar Google Fonts of andere derden. Video's (alleen in Thuis-modus) laden via `youtube-nocookie.com`.

## Web-missies, films en Maaklab

Web-missies linken naar externe sites (nieuw tabblad, zonder verwijzende pagina). De gekozen sites werken zonder account. Zodra een leerling zo'n site opent, gelden de voorwaarden van die site en ziet die site het IP-adres. Bij *Tekenduel* (Quick, Draw!) komen tekeningen in een openbare dataset; de missie waarschuwt daarvoor. *Leer de computer kijken* gebruikt de webcam in de browser; de opdracht vraagt om spullen te filmen, geen gezichten.

Wat leerlingen als bewijs typen en wat ze in het Maaklab maken, blijft in de browser van dat apparaat. Naar de database gaat alleen dat een missie of uitdaging gehaald is. Films laden pas na een klik van YouTube, en alleen als geluid en Thuis-modus aan staan.

## De koppeltabel blijft bij de docent

De lijst *schuilnaam ↔ echte naam* bestaat niet in de code en niet in de database. Bewaar hem lokaal (bijv. in een beveiligd bestand op de schoolomgeving), en deel hem met niemand via het platform. Zonder die lijst zijn de gegevens in de database niet direct naar een leerling te herleiden.

Let op: pseudonieme gegevens blijven onder de AVG persoonsgegevens, omdat de school ze kan herleiden. Pseudonimisering verkleint het risico, maar maakt de gegevens niet anoniem.

## Technische maatregelen

- Leerlingen kunnen geen tabel direct lezen; alles loopt via functies die alleen de eigen rij aanraken (Row Level Security).
- Alleen accounts in de tabel `teachers` kunnen gegevens inzien of exporteren.
- Sessies van leerlingen staan alleen als hash in de database.
- De website voert alleen eigen code uit en praat alleen met de eigen database (Content-Security-Policy). Alleen YouTube-video's vormen een uitzondering, en die laden pas na een klik.
- XP, munten en duelscores hebben een bovengrens in de database. Knoeien in de browser levert dus weinig op.
- Voorlezen gebruikt alleen een stem die op het apparaat zelf staat. Er gaat geen tekst naar internet.
- De site bewaart eigen, openbare bestanden op het apparaat om sneller te openen. Leerlinggegevens zitten daar niet bij.
- Een leerling kan alle eigen gegevens zelf bekijken en downloaden bij *Privacy*.
- Exports bevatten geen codes of hashes.
- Supabase: de database staat in de EU (regio Ierland, `eu-west-1`). Supabase biedt een verwerkersovereenkomst (DPA) aan.
- Bewaartermijn: sluit elk schooljaar af (zie hierboven) en verwijder wat je niet meer nodig hebt.

## Wat de school zelf nog moet regelen

Dit platform neemt technische maatregelen, maar bepaalt niet of de school aan alle regels voldoet. Bespreek met je school: de verwerkersovereenkomst met Supabase, een regel in het register van verwerkingen, de bewaartermijn, en hoe dit past in het Normenkader informatiebeveiliging en privacy (IBP) voor het onderwijs.

## Uitleg voor leerlingen (B1)

> Je logt in met een code van 3 cijfers en twee plaatjes. Daar hoort een schuilnaam bij, niet je echte naam. Op de site staat nergens wie jij echt bent. Alleen je docent weet welke schuilnaam bij jou hoort, en die lijst staat niet op internet.
>
> We bewaren alleen wat je nodig hebt om verder te spelen: je XP, munten, badges, je figuur en items, en welke games je hebt gedaan. En wat je invult op je exit-ticket, zodat je docent weet wat je volgende les nodig hebt.
>
> In de les kan je docent zien bij welke stap of welk spel je bent. Dan zie je bovenin een knop om hulp te vragen. Je docent ziet niet wat je typt. Na de les is het weg. Speel je een duel, dan ziet de ander alleen je schuilnaam en je figuur.
>
> Geen reclame. Geen volgers. Geen e-mailadres. Je code en plaatjes zijn alleen voor jou. Deel ze niet.
