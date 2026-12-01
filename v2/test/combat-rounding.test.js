import test from "node:test";
import assert from "node:assert/strict";
import { resolveBattle, resolveScoutClash } from "../src/combat.js";
import { FACTIONS, getTroopCatalog } from "../src/army.js";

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


test("casus çatışmasında 100'e karşı 25 casus: iki taraf da 25 kaybeder", () => {
  const result = resolveScoutClash({ attackerScouts: 100, defenderScouts: 25 });
  assert.equal(result.attackerLosses, 25);
  assert.equal(result.defenderLosses, 25);
  assert.equal(result.attackerSurvivors, 75);
  assert.equal(result.defenderSurvivors, 0);
  assert.equal(result.informationGathered, true);
});

test("casus çatışmasında sayıca az tarafın tamamı kaybedilir, fark hayatta kalır", () => {
  const result = resolveScoutClash({ attackerScouts: 20, defenderScouts: 35 });
  assert.equal(result.attackerLosses, 20);
  assert.equal(result.defenderLosses, 20);
  assert.equal(result.attackerSurvivors, 0);
  assert.equal(result.defenderSurvivors, 15);
  assert.equal(result.informationGathered, false);
});

test("devlet bonusları onaylanan oranlarla birlik kataloğuna uygulanır", () => {
  const gokturk = getTroopCatalog("gokturk");
  const hun = getTroopCatalog("hun");
  const seljuk = getTroopCatalog("seljuk");

  assert.deepEqual(FACTIONS.gokturk.bonuses, {
    attackPercent: 0, defensePercent: 5, maxHpPercent: 3, movementSpeedPercent: 0
  });
  assert.deepEqual(FACTIONS.hun.bonuses, {
    attackPercent: 5, defensePercent: 0, maxHpPercent: 0, movementSpeedPercent: 3
  });
  assert.deepEqual(FACTIONS.seljuk.bonuses, {
    attackPercent: 3, defensePercent: 3, maxHpPercent: 2, movementSpeedPercent: 0
  });

  assert.equal(gokturk.find(unit => unit.id === "infantry").attack, 30);
  assert.equal(gokturk.find(unit => unit.id === "infantry").infantryDefense, 25);
  assert.equal(hun.find(unit => unit.id === "infantry").attack, 37);
  assert.equal(hun.find(unit => unit.id === "light_cavalry").speed, 33);
  assert.equal(seljuk.find(unit => unit.id === "infantry").attack, 15);
  assert.equal(seljuk.find(unit => unit.id === "infantry").infantryDefense, 21);
});
