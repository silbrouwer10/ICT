// De arcade: korte, snelle minigames voor na de les. Ze geven geen XP en geen munten,
// alleen een eigen record. Een nieuwe game toevoegen: maak een bestand in ./games/ met
// dezelfde vorm (id, titel, tagline, ic, kleur, leerdoel, uitleg, create) en zet hem hieronder.

import firewallFrenzy from './games/firewall-frenzy.js';
import bitBlitz from './games/bit-blitz.js';
import phishOrNot from './games/phish-or-not.js';
import kleurcodeDarts from './games/kleurcode-darts.js';
import sneltoetsNinja from './games/sneltoets-ninja.js';

export const ARCADE = [firewallFrenzy, phishOrNot, bitBlitz, kleurcodeDarts, sneltoetsNinja];
export const arcadeById = new Map(ARCADE.map((g) => [g.id, g]));
