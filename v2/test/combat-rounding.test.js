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

test("scouts are excluded from normal battle power and losses", () => {
 const result=resolveBattle({attackerTroops:{scout:5,infantry:10},defenderTroops:{scout:4,guard:1},
 attackerCatalog:[{id:"scout",building:"barracks",attack:999,carry:0},{id:"infantry",building:"barracks",attack:10,carry:5}],
 defenderCatalog:[{id:"scout",building:"barracks",infantryDefense:999,cavalryDefense:999,carry:0},{id:"guard",building:"barracks",infantryDefense:10,cavalryDefense:10,carry:0}],
 defenderResources:{gold:0,wood:0,food:0,stone:0,iron:0},wallLevel:1});
 assert.equal(result.attackPower,100); assert.equal(result.defensePower,10);
 assert.equal(result.attackerLosses.scout,0); assert.equal(result.attackerSurvivors.scout,5);
 assert.equal(result.defenderLosses.scout,0); assert.equal(result.defenderSurvivors.scout,4);
});
test("scout-only armies survive normal battle untouched",()=>{
 const result=resolveBattle({attackerTroops:{scout:3},defenderTroops:{scout:2},attackerCatalog:[{id:"scout",building:"barracks",attack:999}],defenderCatalog:[{id:"scout",building:"barracks",infantryDefense:999,cavalryDefense:999}],defenderResources:{gold:0,wood:0,food:0,stone:0,iron:0},wallLevel:1});
 assert.equal(result.attackPower,0);assert.equal(result.defensePower,0);assert.deepEqual(result.attackerSurvivors,{scout:3});assert.deepEqual(result.defenderSurvivors,{scout:2});
});
test("100 scouts versus 25 scouts causes 25 casualties on each side",()=>{
 const r=resolveScoutClash({attackerScouts:100,defenderScouts:25});
 assert.equal(r.attackerLosses,25);assert.equal(r.defenderLosses,25);assert.equal(r.attackerSurvivors,75);assert.equal(r.defenderSurvivors,0);assert.equal(r.informationGathered,true);
});
test("faction bonuses match approved percentages",()=>{
 const g=getTroopCatalog("gokturk"),h=getTroopCatalog("hun"),s=getTroopCatalog("seljuk");
 assert.deepEqual(FACTIONS.gokturk.bonuses,{attackPercent:0,defensePercent:5,maxHpPercent:3,movementSpeedPercent:0});
 assert.deepEqual(FACTIONS.hun.bonuses,{attackPercent:5,defensePercent:0,maxHpPercent:0,movementSpeedPercent:3});
 assert.deepEqual(FACTIONS.seljuk.bonuses,{attackPercent:3,defensePercent:3,maxHpPercent:2,movementSpeedPercent:0});
 assert.equal(g.find(u=>u.id==="infantry").maxHp,103);assert.equal(h.find(u=>u.id==="infantry").maxHp,100);assert.equal(s.find(u=>u.id==="infantry").maxHp,102);
 assert.equal(g.find(u=>u.id==="infantry").attack,20);assert.equal(g.find(u=>u.id==="infantry").infantryDefense,32);
 assert.equal(h.find(u=>u.id==="infantry").attack,37);assert.equal(h.find(u=>u.id==="light_cavalry").speed,33);
 assert.equal(s.find(u=>u.id==="infantry").attack,15);assert.equal(s.find(u=>u.id==="infantry").infantryDefense,21);
});


test("HP bonus reduces actual battle casualties", () => {
 const makeBattle = hp => resolveBattle({
  attackerTroops:{infantry:100}, defenderTroops:{guard:100},
  attackerCatalog:[{id:"infantry",building:"barracks",attack:10,carry:0,maxHp:hp}],
  defenderCatalog:[{id:"guard",building:"barracks",infantryDefense:5,cavalryDefense:5,carry:0,maxHp:hp}],
  defenderResources:{gold:0,wood:0,food:0,stone:0,iron:0},wallLevel:1
 });
 const baseline=makeBattle(100),gokturk=makeBattle(103),seljuk=makeBattle(102);
 assert.equal(baseline.attackerLostCount,21);
 assert.equal(gokturk.attackerLostCount,20);
 assert.equal(seljuk.attackerLostCount,20);
 assert.equal(baseline.defenderLostCount,41);
 assert.equal(gokturk.defenderLostCount,39);
 assert.equal(seljuk.defenderLostCount,40);
 assert.ok(gokturk.defenderLostCount < baseline.defenderLostCount);
 assert.ok(seljuk.defenderLostCount <= baseline.defenderLostCount);
});
