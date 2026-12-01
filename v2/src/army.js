import {
  bearerToken, sessionTokenHash, verifySessionToken
} from "./auth.js";

const RESOURCES = ["wood", "food", "iron", "gold", "horses"];
const HORSE_UNITS = new Set(["light_cavalry", "mounted_archer", "heavy_cavalry"]);
function countWorkerConsumingTroops(troops) {
  return Object.entries(troops).reduce((sum, [id, count]) => sum + (HORSE_UNITS.has(id) ? 0 : Math.max(0, Number(count) || 0)), 0);
}
const UNIT_BASE = {
  scout: { name: "Casus", icon: "🕵️", building: "barracks", level: 2, attack: 8, infantryDefense: 8, cavalryDefense: 6, speed: 12, carry: 0, cost: { wood: 45, food: 35, iron: 10 } },
  infantry: { name: "Piyade", icon: "🪓", building: "barracks", level: 1, attack: 28, infantryDefense: 24, cavalryDefense: 18, speed: 6, carry: 30, cost: { wood: 35, food: 45, iron: 15 } },
  archer: { name: "Okçu", icon: "🏹", building: "barracks", level: 3, attack: 34, infantryDefense: 15, cavalryDefense: 12, speed: 7, carry: 20, cost: { wood: 55, food: 35, iron: 20 } },
  shield: { name: "Kalkanlı", icon: "🛡️", building: "barracks", level: 5, attack: 20, infantryDefense: 42, cavalryDefense: 35, speed: 5, carry: 25, cost: { wood: 30, food: 60, iron: 45 } },
  guard: { name: "Elit Muhafız", icon: "⚔️", building: "barracks", level: 10, attack: 58, infantryDefense: 48, cavalryDefense: 40, speed: 6, carry: 35, cost: { wood: 75, food: 90, iron: 70, gold: 10 } },
  light_cavalry: { name: "Hafif Süvari", icon: "🐎", building: "stable", level: 1, attack: 42, infantryDefense: 18, cavalryDefense: 22, speed: 14, carry: 70, cost: { wood: 45, food: 90, iron: 35, horses: 1 } },
  mounted_archer: { name: "Atlı Okçu", icon: "🎯", building: "stable", level: 5, attack: 48, infantryDefense: 24, cavalryDefense: 20, speed: 16, carry: 55, cost: { wood: 75, food: 100, iron: 30, horses: 1 } },
  heavy_cavalry: { name: "Ağır Süvari", icon: "🐴", building: "stable", level: 10, attack: 76, infantryDefense: 48, cavalryDefense: 55, speed: 9, carry: 90, cost: { wood: 90, food: 130, iron: 100, gold: 15, horses: 2 } }
};
export const FACTIONS = {
  gokturk: { name: "Göktürk", bonuses: { attackPercent: 0, defensePercent: 5, maxHpPercent: 3, movementSpeedPercent: 0 } },
  hun: { name: "Hun", bonuses: { attackPercent: 5, defensePercent: 0, maxHpPercent: 0, movementSpeedPercent: 3 } },
  seljuk: { name: "Selçuklu", bonuses: { attackPercent: 3, defensePercent: 3, maxHpPercent: 2, movementSpeedPercent: 0 } }
};
const FACTION_UNITS = {
  gokturk: {
    // Göktürk statları kullanıcının verdiği tabloyla birebir eşleşir.
    infantry: { name: "Çeri", icon: "🗡️", building: "barracks", level: 1, attack: 20, infantryDefense: 30, cavalryDefense: 15 },
    archer: { name: "Yaycı", icon: "🏹", building: "archery", level: 1, attack: 50, attackDisplay: "25 × 2", infantryDefense: 100, cavalryDefense: 30 },
    shield: { name: "Muhafız", icon: "🛡️", building: "barracks", level: 5, attack: 10, infantryDefense: 20, cavalryDefense: 150 },
    guard: { name: "Alp", icon: "⚔️", building: "barracks", level: 10, attack: 100, infantryDefense: 80, cavalryDefense: 40 },
    light_cavalry: { name: "Börü", icon: "🐺", building: "stable", level: 1, attack: 40, infantryDefense: 140, cavalryDefense: 50 },
    mounted_archer: { name: "Atlı Okçu", icon: "🎯", building: "stable", level: 5, attack: 110, infantryDefense: 50, cavalryDefense: 50 },
    heavy_cavalry: { name: "Süvari", icon: "🐴", building: "stable", level: 10, attack: 150, infantryDefense: 110, cavalryDefense: 110 }
  },
  hun: {
    infantry: { name: "Toygun", icon: "🛡️", attack: 35, infantryDefense: 25, cavalryDefense: 15, speed: 16 },
    archer: { name: "Kemankeş", icon: "🏹", attack: 60, attackDisplay: "30 × 2", infantryDefense: 80, cavalryDefense: 35, speed: 16 },
    shield: { name: "Tarık", icon: "🔱", attack: 20, infantryDefense: 25, cavalryDefense: 90, speed: 14 },
    guard: { name: "Barlas", icon: "⚔️", attack: 120, attackDisplay: "120–130", infantryDefense: 60, cavalryDefense: 90, speed: 24 },
    light_cavalry: { name: "Tunga", icon: "🐴", attack: 65, infantryDefense: 50, cavalryDefense: 110, speed: 32 },
    mounted_archer: { name: "Talakan", icon: "🐎", attack: 95, infantryDefense: 85, cavalryDefense: 60, speed: 50 },
    heavy_cavalry: { name: "Tarkan", icon: "🐴", attack: 150, infantryDefense: 110, cavalryDefense: 80, speed: 40 }
  },
  seljuk: {
    // Selçuklu birlikleri: statlar kullanıcının onayladığı tabloyla birebir eşleşir.
    infantry: { name: "Nefer", icon: "🗡️", building: "barracks", level: 1, attack: 15, infantryDefense: 20, cavalryDefense: 10, speed: 22, carry: 30 },
    archer: { name: "Tirkendaz", icon: "🏹", building: "archery", level: 1, attack: 50, attackDisplay: "25 × 2", infantryDefense: 90, cavalryDefense: 15, speed: 22, carry: 30 },
    shield: { name: "Kargılı", icon: "🔱", building: "barracks", level: 5, attack: 40, infantryDefense: 20, cavalryDefense: 90, speed: 18, carry: 40 },
    guard: { name: "Azap", icon: "⚔️", building: "barracks", level: 10, attack: 115, infantryDefense: 55, cavalryDefense: 55, speed: 25, carry: 50 },
    light_cavalry: { name: "Akıncı", icon: "🐎", building: "stable", level: 1, attack: 20, infantryDefense: 50, cavalryDefense: 140, speed: 30, carry: 40 },
    mounted_archer: { name: "Deli", icon: "🐴", building: "stable", level: 5, attack: 60, infantryDefense: 120, cavalryDefense: 20, speed: 45, carry: 80 },
    heavy_cavalry: { name: "Sipahi", icon: "🐴", building: "stable", level: 10, attack: 160, infantryDefense: 90, cavalryDefense: 90, speed: 35, carry: 90 }
  }
};

export const ARMY_UPGRADE_DEFINITIONS = Object.freeze({
  infantryAttack: { name: "Piyade Saldırısı", description: "Piyade birliklerinin saldırı gücünü artırır." },
  infantryDefense: { name: "Piyade Savunması", description: "Piyade saldırılarına karşı savunmayı artırır." },
  cavalryDefense: { name: "Atlı Savunması", description: "Atlı saldırılarına karşı savunmayı artırır." }
});
export function normalizeArmyUpgrades(value = {}) {
  const source = parseJson(value, {});
  return Object.fromEntries(Object.keys(ARMY_UPGRADE_DEFINITIONS).map(key => [key, Math.max(0, Math.min(10, Math.floor(Number(source[key]) || 0)))]));
}
export function getArmyUpgradeCost(nextLevel) {
  if (!Number.isSafeInteger(nextLevel) || nextLevel < 1 || nextLevel > 10) throw new RangeError("Geçersiz ordu geliştirme seviyesi.");
  return nextLevel * 1000;
}

export function getTroopCatalog(factionId, buildings = {}, storedUpgrades = {}) {
  const upgrades = normalizeArmyUpgrades(storedUpgrades);
  const faction = FACTIONS[factionId] ? factionId : "gokturk";
  return Object.entries(UNIT_BASE).map(([id, base]) => {
    const unique = FACTION_UNITS[faction][id] || {};
    const unit = { ...base, ...unique };
    // V2 persists buildings by fixed numeric slot; also accept type-keyed data for compatibility.
    const requiredBuilding = unique.building || base.building;
    const requiredLevel = Number(unique.level || base.level);
    const buildingState = buildings[requiredBuilding] || Object.values(buildings).find(item => item?.type === requiredBuilding);
    const level = Number(buildingState?.level || 1);
    const blacksmithState = buildings.blacksmith || Object.values(buildings).find(item => item?.type === "blacksmith");
    const blacksmithLevel = Math.max(1, Math.min(10, Number(blacksmithState?.level) || 1));
    const blacksmithMultiplier = 1 + (blacksmithLevel - 1) * 0.02;
    const factionBonuses = FACTIONS[faction].bonuses;
    const factionAttackMultiplier = 1 + factionBonuses.attackPercent / 100;
    const factionDefenseMultiplier = 1 + factionBonuses.defensePercent / 100;
    const factionSpeedMultiplier = 1 + factionBonuses.movementSpeedPercent / 100;
    const attackBonus = HORSE_UNITS.has(id) ? 0 : upgrades.infantryAttack;
    const attack = Math.round(unit.attack * factionAttackMultiplier * blacksmithMultiplier) + attackBonus;
    const infantryDefense = Math.round(unit.infantryDefense * factionDefenseMultiplier * blacksmithMultiplier) + upgrades.infantryDefense;
    const cavalryDefense = Math.round(unit.cavalryDefense * factionDefenseMultiplier * blacksmithMultiplier) + upgrades.cavalryDefense;
    const speed = Math.round(unit.speed * factionSpeedMultiplier);
    const maxHp = Math.round(100 * (1 + factionBonuses.maxHpPercent / 100));
    return {
      id, name: unit.name, icon: unit.icon, attackDisplay: unit.attackDisplay || null, building: requiredBuilding,
      requiredLevel, unlocked: level >= requiredLevel, maxHp, requiresHorse: HORSE_UNITS.has(id), workersPerUnit: HORSE_UNITS.has(id) ? 0 : 1,
      buildingLevel: level, attack, infantryDefense, cavalryDefense, speed, carry: unit.carry, cost: { ...base.cost },
      blacksmithLevel, blacksmithBonusPercent: (blacksmithLevel - 1) * 2,
      armyUpgradeBonuses: { infantryAttack: attackBonus, infantryDefense: upgrades.infantryDefense, cavalryDefense: upgrades.cavalryDefense }
    };
  });
}

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}
function parseJson(value, fallback) {
  if (typeof value === "string") return JSON.parse(value || JSON.stringify(fallback));
  return value ?? fallback;
}
export function settleTrainingQueue(troops, queue, now = Date.now()) {
  // Training time is disabled: any legacy queued units join the army immediately.
  const nextTroops = { ...troops };
  let changed = false;
  for (const job of queue) {
    const amount = Number(job.amount || 0);
    if (typeof job.unitId === "string" && Number.isSafeInteger(amount) && amount > 0) {
      nextTroops[job.unitId] = Number(nextTroops[job.unitId] || 0) + amount;
    }
    changed = true;
  }
  return { troops: nextTroops, trainingQueue: [], changed };
}
function armyPower(troops, catalog) {
  const byId = Object.fromEntries(catalog.map(unit => [unit.id, unit]));
  return Object.entries(troops).reduce((sum, [id, count]) => sum + Number(count || 0) * Number(byId[id]?.attack || 0), 0);
}
export async function handleArmyRequest({ req, res, url, pool, sessionSecret }) {
  if (!url.pathname.startsWith("/api/game/army")) return false;
  if (!pool) { sendJson(res, 503, { error: "Oyun kayıt servisi henüz yapılandırılmadı." }); return true; }
  if (!sessionSecret || sessionSecret.length < 32) { sendJson(res, 503, { error: "Oturum güvenlik ayarı eksik." }); return true; }
  if (!["GET", "POST"].includes(req.method)) { res.setHeader("allow", "GET, POST"); sendJson(res, 405, { error: "Yöntem desteklenmiyor." }); return true; }
  const token = bearerToken(req);
  const session = verifySessionToken(token, sessionSecret);
  if (!session) { sendJson(res, 401, { error: "Oturum geçersiz veya süresi dolmuş." }); return true; }
  const valid = await pool.query(
    "SELECT p.id FROM umaykut_v2.players p JOIN umaykut_v2.player_sessions s ON s.player_id=p.id WHERE p.id=$1 AND s.token_hash=$2 AND s.expires_at>NOW()",
    [session.id, sessionTokenHash(token)]
  );
  if (!valid.rowCount) { sendJson(res, 401, { error: "Oyuncu oturumu bulunamadı." }); return true; }

  const client = await pool.connect();
  let transaction = false;
  try {
    await client.query("BEGIN"); transaction = true;
    await client.query("INSERT INTO umaykut_v2.player_game_state(player_id) VALUES($1) ON CONFLICT(player_id) DO NOTHING", [session.id]);
    const result = await client.query(
      "SELECT faction_id, resources, buildings, troops, training_queue, worker_pool, worker_assignments, army_upgrades FROM umaykut_v2.player_game_state WHERE player_id=$1 FOR UPDATE",
      [session.id]
    );
    const row = result.rows[0];
    const resources = parseJson(row.resources, {});
    const workerPool = Math.max(1800, Number(row.worker_pool ?? 1800) || 1800);
    const workerAssignments = parseJson(row.worker_assignments, {});
    const assignedWorkers = Object.values(workerAssignments).reduce((sum, value) => sum + Math.max(0, Number(value) || 0), 0);
    const buildings = parseJson(row.buildings, {});
    let troops = parseJson(row.troops, {});
    const storedQueue = parseJson(row.training_queue, []);
    const settledQueue = settleTrainingQueue(troops, storedQueue);
    troops = settledQueue.troops;
    let workerConsumingUnits = countWorkerConsumingTroops(troops);
    let idleWorkers = Math.max(0, workerPool - assignedWorkers - workerConsumingUnits);
    let queue = settledQueue.trainingQueue;
    if (settledQueue.changed) {
      await client.query("UPDATE umaykut_v2.player_game_state SET troops=$2::jsonb, training_queue=$3::jsonb WHERE player_id=$1",
        [session.id, JSON.stringify(troops), JSON.stringify(queue)]);
    }
    const factionId = FACTIONS[row.faction_id] ? row.faction_id : "gokturk";
    let armyUpgrades = normalizeArmyUpgrades(row.army_upgrades);
    let catalog = getTroopCatalog(factionId, buildings, armyUpgrades);

    if (req.method === "POST" && url.pathname === "/api/game/army/recruit") {
      let body = "";
      for await (const chunk of req) { body += chunk; if (body.length > 8192) throw new Error("İstek çok büyük."); }
      const input = JSON.parse(body || "{}");
      const unitId = String(input.unitId || "");
      const amount = Number(input.amount ?? 1);
      const unit = catalog.find(item => item.id === unitId);
      if (!unit || !unit.unlocked) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 400, { error: "Bu birlik için gerekli bina seviyesi henüz açılmadı." }); return true;
      }
      if (!Number.isSafeInteger(amount) || amount < 1) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 400, { error: "Geçerli bir asker yetiştirme miktarı girmelisin." }); return true;
      }
      const costs = Object.fromEntries(Object.entries(unit.cost || {}).map(([key, value]) => [key, Number(value) * amount]));
      if (Object.values(costs).some(value => !Number.isSafeInteger(value))) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 400, { error: "Asker miktarı hesaplanamayacak kadar yüksek." }); return true;
      }
      const missing = Object.entries(costs).filter(([key, value]) => Number(resources[key] || 0) < value);
      if (missing.length) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 409, { error: "Yetersiz kaynak: " + missing.map(([key, value]) => key + " " + value).join(", ") }); return true;
      }
      const workerCost = unit.requiresHorse ? 0 : amount;
      if (workerPool - assignedWorkers - workerConsumingUnits < workerCost) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 409, { error: "Yeterli boş işçi yok. İşçi havuzunu veya kaynak dağılımını kontrol et." }); return true;
      }
      for (const [key, value] of Object.entries(costs)) resources[key] = Number(resources[key] || 0) - value;
      troops[unitId] = Number(troops[unitId] || 0) + amount;
      workerConsumingUnits += workerCost;
      idleWorkers = Math.max(0, workerPool - assignedWorkers - workerConsumingUnits);
      await client.query(
        "UPDATE umaykut_v2.player_game_state SET resources=$2::jsonb, troops=$3::jsonb, updated_at=NOW() WHERE player_id=$1",
        [session.id, JSON.stringify(resources), JSON.stringify(troops)]
      );
    }

    if (req.method === "POST" && url.pathname === "/api/game/army/upgrade") {
      let body = "";
      for await (const chunk of req) { body += chunk; if (body.length > 8192) throw new Error("İstek çok büyük."); }
      const input = JSON.parse(body || "{}");
      const upgradeId = String(input.upgradeId || "");
      if (!Object.hasOwn(ARMY_UPGRADE_DEFINITIONS, upgradeId)) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 400, { error: "Geçersiz ordu geliştirmesi." }); return true;
      }
      const currentLevel = armyUpgrades[upgradeId];
      if (currentLevel >= 10) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 409, { error: "Bu geliştirme zaten en yüksek seviyede." }); return true;
      }
      const nextLevel = currentLevel + 1;
      const goldCost = getArmyUpgradeCost(nextLevel);
      const currentGold = Math.max(0, Number(resources.gold) || 0);
      if (currentGold < goldCost) {
        await client.query("ROLLBACK"); transaction = false;
        sendJson(res, 409, { error: "Yetersiz altın.", requiredGold: goldCost, availableGold: currentGold }); return true;
      }
      resources.gold = currentGold - goldCost;
      armyUpgrades = { ...armyUpgrades, [upgradeId]: nextLevel };
      await client.query(
        "UPDATE umaykut_v2.player_game_state SET resources=$2::jsonb, army_upgrades=$3::jsonb, updated_at=NOW() WHERE player_id=$1",
        [session.id, JSON.stringify(resources), JSON.stringify(armyUpgrades)]
      );
      catalog = getTroopCatalog(factionId, buildings, armyUpgrades);
    }
    await client.query("COMMIT"); transaction = false;
    const latest = await pool.query("SELECT resources, army_upgrades FROM umaykut_v2.player_game_state WHERE player_id=$1", [session.id]);
    const finalResources = parseJson(latest.rows[0]?.resources, resources);
    sendJson(res, 200, {
      factionId, factionName: FACTIONS[factionId].name, troops,
      armyUpgrades: normalizeArmyUpgrades(latest.rows[0]?.army_upgrades ?? armyUpgrades),
      workerPool, assignedWorkers, idleWorkers, workerConsumingUnits,
      trainingQueue: queue.map(job => ({ ...job, name: catalog.find(unit => unit.id === job.unitId)?.name || job.unitId })), catalog,
      totalUnits: Object.values(troops).reduce((sum, count) => sum + Number(count || 0), 0),
      armyPower: armyPower(troops, catalog), resources: finalResources,
      serverNow: new Date().toISOString()
    });
    return true;
  } catch (error) {
    if (transaction) { try { await client.query("ROLLBACK"); } catch {} }
    console.error("V2 army request failed", { message: String(error.message || "unknown").slice(0, 180) });
    sendJson(res, error.status || 400, { error: error.status ? error.message : "Ordu işlemi tamamlanamadı." });
    return true;
  } finally {
    client.release();
  }
}
