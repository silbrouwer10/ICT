// Verwerkt de uitkomst van een module: opslaan, XP, nieuwe badges en een level-up-moment.
import { getSync } from './sync-adapter.js';
import { currentStudent, refresh } from './session.js';
import { levelInfo, earnedBadges, BADGES } from './xp.js';
import { feedback } from './feedback.js';
import { audio } from './audio.js';
import { LOOTBOX_PRIJS } from './catalog.js';
import { flyCoins, levelUpCard } from './celebrate.js';

export async function recordResult(moduleId, level, result) {
  const before = currentStudent();
  if (!before) return null;
  const sync = await getSync();
  const saved = await sync.saveProgress({ moduleId, level, score: result.score || 0, stars: result.stars || 0, xp: result.xp || 0, badges: result.badges || [] });
  if (saved?.queued) {
    feedback.coach('Even geen verbinding. Je resultaat is bewaard en wordt straks vanzelf verstuurd.', { type: 'info', ms: 7000 });
    return null;
  }
  const res = await settleBadges(before);
  const coins = (res?.after?.coins ?? 0) - (before.coins ?? 0);
  if (coins > 0) {
    flyCoins(coins, res.after.coins);
    // De munten vliegen al zichtbaar naar boven. Alleen iets zeggen als er net een lootbox klaarstaat.
    if ((before.coins ?? 0) < LOOTBOX_PRIJS && res.after.coins >= LOOTBOX_PRIJS) feedback.coach(`Je hebt ${res.after.coins} munten. Er staat een lootbox voor je klaar.`, { type: 'goed', ms: 5000 });
  }
  return res;
}

/** Vergelijk de stand voor en na, ken nieuwe badges toe en vier level-ups. */
export async function settleBadges(before = currentStudent(), extra = {}) {
  const sync = await getSync();
  let after = await refresh();
  if (!after) return null;
  const wanted = earnedBadges({ ...after, ...extra }).filter((b) => !after.badges.includes(b));
  if (wanted.length) { await sync.addBadges(wanted); after = await refresh(); }

  const newBadges = after.badges.filter((b) => !(before?.badges || []).includes(b));
  newBadges.forEach((b, i) => setTimeout(() => {
    if (BADGES[b]) feedback.coach(`Nieuwe badge: ${BADGES[b].label}. ${BADGES[b].uitleg}`, { type: 'goed', ms: 6000 });
  }, 600 * i));
  const lvBefore = levelInfo(before?.xp || 0).level;
  const lvAfter = levelInfo(after.xp).level;
  if (lvAfter > lvBefore) {
    audio.play('levelup');
    feedback.burst(innerWidth / 2, innerHeight / 3, { count: 48 });
    setTimeout(() => levelUpCard(lvAfter, after.avatar), 500);
  }
  return { after, newBadges, levelUp: lvAfter > lvBefore };
}
