import test from "node:test";
import assert from "node:assert/strict";
import { resolveBattle } from "../src/combat.js";

test("karma piyade-atlı savunma gücünü tam sayıya yuvarlar", () => {
  const result = resolveBattle({
    attackerTroops: { infantry: 1, cavalry: 2 },
    defenderTroops: { guard: 1 },
    attackerCatalog: [
      { id: "infantry", building: "barracks", attack: 10, carry: 0 },
      { id: "cavalry", building: "stable", attack: 10, carry: 0 }
    ],
    defenderCatalog: [
      { id: "guard", building: "barracks", infantryDefense: 8, cavalryDefense: 3, carry: 0 }
    ],
    defenderResources: { gold: 1000, wood: 1000, food: 1000, stone: 1000, iron: 1000 },
    wallLevel: 1
  });

  assert.equal(result.defensePower, 5);
  assert.equal(Number.isSafeInteger(result.defensePower), true);
});

test("casuslar genel saldırı ve savunma gücüne veya kayıplara katılmaz", () => {
  const result = resolveBattle({
    attackerTroops: { scout: 5, infantry: 10 },
    defenderTroops: { scout: 4, guard: 1 },
    attackerCatalog: [
      { id: "scout", building: "barracks", attack: 999, carry: 0 },
      { id: "infantry", building: "barracks", attack: 10, carry: 5 }
    ],
    defenderCatalog: [
      { id: "scout", building: "barracks", infantryDefense: 999, cavalryDefense: 999, carry: 0 },
      { id: "guard", building: "barracks", infantryDefense: 10, cavalryDefense: 10, carry: 0 }
    ],
    defenderResources: { gold: 0, wood: 0, food: 0, stone: 0, iron: 0 },
    wallLevel: 1
  });

  assert.equal(result.attackPower, 100);
  assert.equal(result.defensePower, 10);
  assert.equal(result.attackerLosses.scout, 0);
  assert.equal(result.attackerSurvivors.scout, 5);
  assert.equal(result.defenderLosses.scout, 0);
  assert.equal(result.defenderSurvivors.scout, 4);
});

test("yalnızca casuslardan oluşan kuvvetler genel savaşta kayıp vermez", () => {
  const result = resolveBattle({
    attackerTroops: { scout: 3 },
    defenderTroops: { scout: 2 },
    attackerCatalog: [{ id: "scout", building: "barracks", attack: 999, carry: 0 }],
    defenderCatalog: [{ id: "scout", building: "barracks", infantryDefense: 999, cavalryDefense: 999, carry: 0 }],
    defenderResources: { gold: 0, wood: 0, food: 0, stone: 0, iron: 0 },
    wallLevel: 1
  });

  assert.equal(result.attackPower, 0);
  assert.equal(result.defensePower, 0);
  assert.deepEqual(result.attackerSurvivors, { scout: 3 });
  assert.deepEqual(result.defenderSurvivors, { scout: 2 });
  assert.equal(result.attackerLostCount, 0);
  assert.equal(result.defenderLostCount, 0);
});
