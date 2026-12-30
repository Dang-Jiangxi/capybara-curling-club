// Screenshot + smoke-test driver (local tooling only; not part of the entry).
// Reuses playwright-core already installed in ../make-fun-open-world/tools.
import { readFileSync, statSync } from 'node:fs';
let chromium;
try { ({ chromium } = await import('playwright-core')); }
catch { ({ chromium } = await import('../../make-fun-open-world/tools/node_modules/playwright-core/index.mjs')); }
const root = new URL('..', import.meta.url).pathname;
const shots = JSON.parse(readFileSync(root + 'shots.json', 'utf8'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
for (const s of shots) {
  await page.goto('file://' + root + 'game/index.html' + s.query);
  await page.waitForTimeout(900);
  await page.screenshot({ path: root + 'screenshots/' + s.name, type: 'jpeg', quality: 82 });
  console.log(s.name, statSync(root + 'screenshots/' + s.name).size, 'bytes');
}
// ---- gameplay smoke test ----
await page.goto('file://' + root + 'game/index.html?seed=7');
await page.waitForTimeout(500);
const result = await page.evaluate(async () => {
  const g = window.__game, S = g.S, out = {};
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, timeout = 16000) => {
    const t0 = Date.now();
    while (!fn() && Date.now() - t0 < timeout) await wait(120);
    return fn();
  };
  // physics sanity via simulation: draw weight + curl offset, hog, takeout power
  const draw = g.simulate([], { angle: 0, power: 0.71, spin: 1, team: 0 }, 1 / 60);
  out.drawRest = { x: Math.round(draw.me.x), y: Math.round(draw.me.y), curlOffset: Math.round(draw.me.y - 394) };
  const light = g.simulate([], { angle: 0, power: 0.42, spin: 1, team: 0 }, 1 / 60);
  out.lightRestX = Math.round(light.me.x); // should stop before hog line 762
  // start match: player has hammer end 1, so Otters throw first
  g.startGame();
  out.start = g.state();
  out.aiThrew = await until(() => S.turn >= 1 && S.phase === 'aim');
  out.afterAi = { ...g.state(), aiStones: S.stones.filter(s => s.team === 1 && s.alive).length };
  // player delivers a draw with sweeping held
  g.deliverNow(0.71, -0.01, 1);
  await wait(700);
  g.setSweep(true);
  await wait(900);
  out.sweepingSeen = { sweeping: S.sweeping, sweepPower: +S.sweepPower.toFixed(2), trailPts: S.trail.length };
  out.playerStoneDone = await until(() => S.turn >= 2);
  g.setSweep(false);
  out.afterPlayer = g.state();
  // let AI throw again, then force a scoring end: 2 orange counting vs 1 teal
  out.aiThrew2 = await until(() => S.phase === 'aim' && S.turn >= 3);
  S.stones = [];
  g.placeStone(0, g.TEE.x - 20, g.TEE.y + 10);
  g.placeStone(0, g.TEE.x + 46, g.TEE.y - 34);
  g.placeStone(1, g.TEE.x + 92, g.TEE.y + 58);
  g.forceEnd();
  out.endScore = { ...g.state(), endInfo: { team: S.endInfo.team, points: S.endInfo.points } };
  g.nextEnd();
  out.nextEnd = g.state(); // hammer should pass to Otters (team 1), end 2
  // AI planner returns a sane shot and is fast enough
  const t0 = performance.now();
  const plan = g.aiPlan();
  out.aiPlan = { angle: +plan.angle.toFixed(3), power: +plan.power.toFixed(2), spin: plan.spin, ms: Math.round(performance.now() - t0) };
  // hog rule: weak player stone gets removed (force player's turn)
  S.phase = 'aim'; S.turn = 1; S.hammer = 0; // turn1 = hammer team = player
  g.deliverNow(0.40, 0, 1);
  out.hogDone = await until(() => S.turn >= 2 || S.phase === 'aiThink' || S.phase === 'endScore');
  out.hogRemoved = !S.stones.some(s => s.team === 0 && s.alive && s.x < g.HOG_FAR);
  return out;
});
console.log('SMOKE', JSON.stringify(result, null, 1));
console.log('CONSOLE_ERRORS', JSON.stringify(errors));
await browser.close();
