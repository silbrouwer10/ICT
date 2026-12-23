# Privacy en pseudonimisering — notitie voor docent en FG

## Wat het platform opslaat

| Gegeven | Waarom |
| --- | --- |
| Klascode (bijv. H1A) en schooljaar | Leerlingen groeperen, live pauze per klas |
| Schuilnaam (bijv. NeonVos) | Inloggen en voortgang tonen |
| Inlogcode van 3 cijfers (uniek per leerling) | Inloggen in één stap. De docent kan de code zien om kaartjes te printen |
| Status (actief / geblokkeerd / gearchiveerd) | Toegang beheren |
| XP, munten, badges, streak, gekozen figuur en verzamelde items | Motivatie in het platform |
| Voortgang per module en niveau | Zien waar leerlingen vastlopen |
| Antwoord op een live stelling (getal 0 tot 100) | Stip op het bord, zonder naam. Wordt gewist als de docent de stelling stopt of een nieuwe start |
| Exit-tickets (score 1–5, twee korte tekstregels) | Lesevaluatie |

Niet opgeslagen: echte namen, e-mailadressen, geboortedata, foto's, trackers of advertenties. Om het raden van codes af te remmen, bewaart de database bij een foute code een tijdstip en een hash van het netwerkadres met een dagzout. Die rijen worden na een uur verwijderd.

## Code van 3 cijfers: gemak, geen geheim

Met ongeveer 100 leerlingen op 900 mogelijke codes is een willekeurige gok ongeveer 1 op 9 raak. De code beschermt dus tegen verkeerd klikken, niet tegen een vastberaden klasgenoot. Dat is aanvaardbaar omdat er geen persoonsgegevens achter zitten: alleen een schuilnaam, punten en exit-tickets. Na 40 foute codes in 10 minuten vanaf hetzelfde netwerk moet iedereen op dat netwerk even wachten. Vermoed je misbruik, geef dan met *Nieuwe code* een andere code.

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
- Exports bevatten geen codes of hashes.
- Supabase: de database staat in de EU (regio Ierland, `eu-west-1`). Supabase biedt een verwerkersovereenkomst (DPA) aan.
- Bewaartermijn: archiveer klassen aan het eind van het schooljaar en verwijder ze na de afgesproken termijn (bijv. na het volgende schooljaar).

## Uitleg voor leerlingen (B1)

> Je logt in met een code van 3 cijfers. Daar hoort een schuilnaam bij, niet je echte naam. Op de site staat nergens wie jij echt bent. Alleen je docent weet welke schuilnaam bij jou hoort, en die lijst staat niet op internet.
>
> We bewaren alleen wat je nodig hebt om verder te spelen: je XP, munten, badges, je figuur en items, en welke games je hebt gedaan. En wat je invult op je exit-ticket, zodat je docent weet wat je volgende les nodig hebt.
>
> Geen reclame. Geen volgers. Geen e-mailadres. Je code van 3 cijfers is er zodat niemand per ongeluk op jouw naam klikt. Deel hem niet.
