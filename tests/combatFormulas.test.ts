import assert from 'node:assert/strict';
import test from 'node:test';
import { CAMPAIGN_CHAPTERS } from '../src/data/campaign.ts';
import {
  calcHeroStatsAtLevel,
  calcTeamPower,
  getHeroById,
  HERO_ROSTER,
  STARTER_HERO_IDS,
} from '../src/data/heroes.ts';

test('HERO_ROSTER contains 22 unique heroes covering R, SR, SSR rarities', () => {
  assert.equal(HERO_ROSTER.length, 22);
  const ids = new Set(HERO_ROSTER.map((h) => h.id));
  assert.equal(ids.size, 22);

  const rarities = new Set(HERO_ROSTER.map((h) => h.rarity));
  assert.ok(rarities.has('R') && rarities.has('SR') && rarities.has('SSR'));
});

test('Hero stats scale strictly monotonically with level and team power increases', () => {
  const naruto = getHeroById('hero-arithmetic');
  const lv1 = calcHeroStatsAtLevel(naruto, 1);
  const lv5 = calcHeroStatsAtLevel(naruto, 5);
  const lv10 = calcHeroStatsAtLevel(naruto, 10);

  assert.ok(lv5.hp > lv1.hp && lv10.hp > lv5.hp);
  assert.ok(lv5.atk > lv1.atk && lv10.atk > lv5.atk);
  assert.ok(lv5.def > lv1.def && lv10.def > lv5.def);
  assert.ok(lv5.power > lv1.power && lv10.power > lv5.power);

  const basePower = calcTeamPower({}, STARTER_HERO_IDS);
  const upgradedPower = calcTeamPower({ 'hero-arithmetic': 5 }, STARTER_HERO_IDS);
  assert.ok(upgradedPower > basePower);
});

test('Campaign defines 3 chapters x 5 stages = 15 stages with 3 chapter bosses', () => {
  assert.equal(CAMPAIGN_CHAPTERS.length, 3);
  const allStages = CAMPAIGN_CHAPTERS.flatMap((c) => c.stages);
  assert.equal(allStages.length, 15);

  const bosses = allStages.filter((s) => s.isBoss);
  assert.equal(bosses.length, 3);
  assert.deepEqual(
    bosses.map((b) => b.id),
    ['1-5', '2-5', '3-5'],
  );
});
