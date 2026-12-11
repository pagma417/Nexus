import assert from "node:assert/strict";
import test from "node:test";
import {
  addTx,
  beginCampaign,
  claimQuest,
  currentDay,
  freshState,
  levelFromXp,
  monthTotals,
  sealDay,
  startCampaign,
  toggleStep,
} from "./engine.ts";

test("level climbs with the written curve", () => {
  assert.equal(levelFromXp(0).level, 1);
  assert.equal(levelFromXp(99).level, 1);
  assert.equal(levelFromXp(100).level, 2);
  assert.equal(levelFromXp(100 + 150).level, 3);
});

function finish(state: ReturnType<typeof freshState>, id: string) {
  let next = state;
  for (let index = 0; index < next.quests[id].steps.length; index += 1) {
    next = toggleStep(next, id, index);
  }
  return claimQuest(next, id);
}

test("quest xp is granted once", () => {
  let state = startCampaign(freshState());
  state = finish(state, "d1-py");
  const once = state.xp;
  state = claimQuest(state, "d1-py");
  assert.equal(state.xp, once);
  assert.equal(once, 50);
  assert.equal(state.achievements.includes("start"), true);
});

test("day seals without waiting for every checkbox", () => {
  const date = new Date("2026-12-09T12:00:00");
  let state = startCampaign(freshState());
  state = sealDay(state, date);
  assert.deepEqual(state.sealedDays, [1]);
  assert.equal(state.streak, 1);
  const again = sealDay(state, date);
  assert.deepEqual(again.sealedDays, [1, 2]);
});

test("placement skip starts later", () => {
  const state = beginCampaign(freshState(), 6, { code: 4, english: 3, fromDay: 6 });
  assert.deepEqual(state.skippedDays, [1, 2, 3, 4, 5]);
  assert.equal(currentDay(state), 6);
  assert.equal(state.xp, 80 * 4 + 240);
  assert.equal(state.skipXpGranted, state.xp);
});

test("skipped days pay for a day-3 start", () => {
  const state = beginCampaign(freshState(), 3, { code: 2, english: 1, fromDay: 3 });
  assert.equal(state.xp, 160);
  assert.equal(levelFromXp(state.xp).level, 2);
});

test("month balance is income minus expenses", () => {
  let state = freshState();
  state = addTx(state, { id: "a", kind: "income", category: "Работа", note: "зарплата", cents: 100000, date: "2026-12-01" });
  state = addTx(state, { id: "b", kind: "expense", category: "Еда", note: "кофе", cents: 25000, date: "2026-12-09" });
  const totals = monthTotals(state.txs, "2026-12");
  assert.equal(totals.income, 100000);
  assert.equal(totals.expense, 25000);
  assert.equal(totals.balance, 75000);
  assert.equal(state.quests["side-expense"].claimed, true);
  assert.equal(state.quests["side-income"].claimed, true);
});
