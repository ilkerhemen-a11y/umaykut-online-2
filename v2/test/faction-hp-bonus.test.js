import test from "node:test";
import assert from "node:assert/strict";
import { resolveBattle } from "../src/combat.js";
import { FACTIONS } from "../src/army.js";

const troops = { infantry: 1000 };
const catalog = [{ id: "infantry", building: "barracks", attack: 100, infantryDefense: 100, cavalryDefense: 100, carry: 0 }];
const resources = { gold: 0, wood: 0, food: 0, stone: 0, iron: 0 };

function battle(attackerMaxHpPercent = 0, defenderMaxHpPercent = 0) {
  return resolveBattle({
    attackerTroops: troops,
    defenderTroops: troops,
    attackerCatalog: catalog,
    defenderCatalog: catalog,
    defenderResources: resources,
    wallLevel: 1,
    attackerMaxHpPercent,
    defenderMaxHpPercent
  });
}

test("Göktürk HP +%3 asker kayıplarını azaltır", () => {
  const normal = battle();
  const durable = battle(FACTIONS.gokturk.bonuses.maxHpPercent, 0);
  assert.ok(durable.attackerLostCount < normal.attackerLostCount);
  assert.equal(FACTIONS.gokturk.bonuses.maxHpPercent, 3);
});

test("Selçuklu HP +%2 asker kayıplarını azaltır", () => {
  const normal = battle();
  const durable = battle(FACTIONS.seljuk.bonuses.maxHpPercent, 0);
  assert.ok(durable.attackerLostCount < normal.attackerLostCount);
  assert.equal(FACTIONS.seljuk.bonuses.maxHpPercent, 2);
});

test("Hun HP bonusu olmadığı için ek dayanıklılık uygulanmaz", () => {
  const normal = battle();
  const hun = battle(FACTIONS.hun.bonuses.maxHpPercent, 0);
  assert.equal(FACTIONS.hun.bonuses.maxHpPercent, 0);
  assert.equal(hun.attackerLostCount, normal.attackerLostCount);
});

test("savunan devletin HP bonusu da savunma kayıplarını azaltır", () => {
  const normal = battle();
  const durable = battle(0, FACTIONS.gokturk.bonuses.maxHpPercent);
  assert.ok(durable.defenderLostCount < normal.defenderLostCount);
});
