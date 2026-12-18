# Privacy en pseudonimisering — notitie voor docent en FG

## Wat het platform opslaat

| Gegeven | Waarom |
| --- | --- |
| Klascode (bijv. H1A) en schooljaar | Leerlingen groeperen, live pauze per klas |
| Schuilnaam (bijv. NeonVos) | Inloggen en voortgang tonen |
| Gehashte 3-cijferige code | Voorkomen dat iemand per ongeluk op de verkeerde naam klikt |
| Status (actief / geblokkeerd / gearchiveerd) | Toegang beheren |
| XP, badges, streak, avatar-instellingen | Motivatie in het platform |
| Voortgang per module en niveau | Zien waar leerlingen vastlopen |
| Exit-tickets (score 1–5, twee korte tekstregels) | Lesevaluatie |

Niet opgeslagen: echte namen, e-mailadressen, geboortedata, foto's, IP-adressen in eigen tabellen, trackers of advertenties. Lettertypes en iconen worden zelf gehost; er gaan geen verzoeken naar Google Fonts of andere derden. Video's (alleen in Thuis-modus) laden via `youtube-nocookie.com`.

## De koppeltabel blijft bij de docent

De lijst *schuilnaam ↔ echte naam* bestaat niet in de code en niet in de database. Bewaar hem lokaal (bijv. in een beveiligd bestand op de schoolomgeving), en deel hem met niemand via het platform. Zonder die lijst zijn de gegevens in de database niet direct naar een leerling te herleiden.

Let op: pseudonieme gegevens blijven onder de AVG persoonsgegevens, omdat de school ze kan herleiden. Pseudonimisering verkleint het risico, maar maakt de gegevens niet anoniem.

## Technische maatregelen

- Leerlingen kunnen geen tabel direct lezen; alles loopt via functies die alleen de eigen rij aanraken (Row Level Security).
- Alleen accounts in de tabel `teachers` kunnen gegevens inzien of exporteren.
- Exports bevatten geen codes of hashes.
- Supabase: kies bij het aanmaken van het project een EU-regio (bijv. Frankfurt). Supabase biedt een verwerkersovereenkomst (DPA) aan.
- Bewaartermijn: archiveer klassen aan het eind van het schooljaar en verwijder ze na de afgesproken termijn (bijv. na het volgende schooljaar).

## Uitleg voor leerlingen (B1)

> Je logt in met een schuilnaam, niet met je echte naam. Op de site staat nergens wie jij echt bent. Alleen je docent weet welke schuilnaam bij jou hoort, en die lijst staat niet op internet.
>
> We bewaren alleen wat je nodig hebt om verder te spelen: je XP, je badges, je avatar en welke games je hebt gedaan. En wat je invult op je exit-ticket, zodat je docent weet wat je volgende les nodig hebt.
>
> Geen reclame. Geen volgers. Geen e-mailadres. Je code van 3 cijfers is er zodat niemand per ongeluk op jouw naam klikt. Deel hem niet.
