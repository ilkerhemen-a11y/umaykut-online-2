import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/server.js";
import { applyVillageSelection } from "../public/village-selection.js";

test("village building selection updates only the active marker and its accessible pressed state", () => {
  const makeMarker=(slot)=>{
    const classes=new Set();
    return {dataset:{buildingSlot:String(slot)},classes,attributes:{},classList:{toggle(name,force){if(force)classes.add(name);else classes.delete(name);}},setAttribute(name,value){this.attributes[name]=value;}};
  };
  const markers=[makeMarker(1),makeMarker(2),makeMarker(8)];
  applyVillageSelection(markers,"8");
  assert.equal(markers[0].classes.has("is-selected"),false);
  assert.equal(markers[1].attributes["aria-pressed"],"false");
  assert.equal(markers[2].classes.has("is-selected"),true);
  assert.equal(markers[2].attributes["aria-pressed"],"true");
  applyVillageSelection(markers,null);
  assert.equal(markers[2].classes.has("is-selected"),false);
  assert.equal(markers[2].attributes["aria-pressed"],"false");
});

test("V2 serves the Göktürk village image with nine compact building numbers", async (t) => {
  const server=createServer({ pool: null });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=`http://127.0.0.1:${server.address().port}`;

  const page=await fetch(base+"/");
  assert.equal(page.status,200);
  const html=await page.text();
  assert.match(html,/id="village-name-title">Yeni Yurdum/);
  assert.match(html,/id="founding-dialog"/);
  assert.match(html,/id="map-city-name">Yeni Yurdum/);
  assert.match(html,/id="founding-village-name"/);
  assert.match(html,/id="founding-submit"[^>]*disabled/);
  assert.match(html,/Kızıl Bozkır/);
  assert.match(html,/Altın Hâkimiyet/);
  assert.match(html,/Göklerin Hâkimiyeti/);
  assert.match(html,/founding-gokturk-image/);
  assert.ok(html.includes("IMG-20261117-WA0073.jpg"));
  assert.doesNotMatch(html,/İlker.in Yurdu/);
  assert.match(html,/id="settings-dialog"/);
  assert.match(html,/id="open-ranking"/);
  assert.match(html,/id="ranking-dialog"/);
  assert.match(html,/id="ranking-my-position"/);
  assert.match(html,/id="ranking-list"/);
  assert.match(html,/Tek genel puan: Bina %25/);
  assert.match(html,/id="battle-reports-dialog"/);
  assert.match(html,/data-action="battle-reports"/);
  assert.match(html,/id="battle-reports-list"/);
  assert.match(html,/data-action="inventory"/);
  assert.match(html,/data-action="incoming-attacks"/);
  assert.match(html,/data-action="outgoing-attacks"/);
  assert.match(html,/id="incoming-attacks-dialog"/);
  assert.match(html,/id="outgoing-attacks-dialog"/);
  assert.match(html,/id="neutral-region-dialog"/);
  assert.match(html,/id="neutral-region-action"/);
  assert.doesNotMatch(html,/class="map-legend"/);
  assert.doesNotMatch(html,/data-resource="(?:grain|wood|stone)"/);
  assert.match(html,/köyünün erişim alanındaki bir kaynak görseline dokun/);
  assert.match(html,/id="open-settings"/);
  assert.match(html,/class="map-shortcut-card map-shortcut-settings" id="open-settings"[^>]*aria-haspopup="dialog"[^>]*aria-controls="settings-dialog"/);
  assert.match(html,/id="logout-button"/);
  assert.match(html,/id="setting-reduced-motion"/);
  assert.match(html,/id="setting-compact-resources"/);
  assert.match(html,/\/assets\/IMG-20261117-WA0073\.jpg/);
  assert.match(html,/href="\/app\.css\?v=seljuk-center-hero-20261128"/);
  assert.ok(html.includes('src="/app.js?v=village-faction-art-20261126"'));
  assert.match(html,/id="production-dialog"/);
  assert.match(html,/id="production-open"/);
  assert.match(html,/id="production-resource-grid"/);
  assert.match(html,/id="production-breakdown-list"/);
  const stageStart=html.indexOf('<div class="city-stage">');
  const stageEnd=html.indexOf('\n      <section id="building-upgrade-tracker"',stageStart);
  assert.ok(stageEnd>stageStart);
  const stageHtml=html.slice(stageStart,stageEnd);
  assert.ok(stageHtml.includes('<img class="city-art"') && stageHtml.includes('<div class="building-numbers"'));
  const stageMarkupEnd=html.indexOf('\n        </div>\n        <div class="village-camera-controls"',stageStart);
  assert.ok(stageMarkupEnd>stageStart,"camera controls stay outside the zoomed artwork layer");
  assert.ok(stageHtml.includes('id="village-zoom-in"') && stageHtml.includes('id="village-zoom-out"') && stageHtml.includes('id="village-zoom-reset"'));
  assert.match(stageHtml,/aria-label="Köy görünümü yakınlaştırma kontrolleri"/);
  assert.match(stageHtml,/id="village-zoom-label" aria-live="polite">100%/);
  assert.match(stageHtml,/class="wall-number" id="wall-position-marker"/);
  assert.match(stageHtml,/left:50\.3%;top:75\.3%/);
  assert.match(stageHtml,/Sur \/ Sığınak/);
  assert.match(html,/id="wall-dialog"/);
  assert.ok(html.includes('class="dialog-emblem wall-dialog-emblem" src="/assets/buildings/wall.svg"'));
  assert.match(html,/id="wall-defense"/);
  assert.match(html,/id="wall-shelter"/);
  assert.doesNotMatch(html,/wall-position-(?:toggle|confirm|status)|wall-position-tools/);
  assert.doesNotMatch(html,/data-faction="gokturk"/);
  assert.match(html,/data-faction-choice="gokturk" aria-pressed="false"/);
  assert.equal((html.match(/class="building-number(?: is-center)?"/g)||[]).length,9);
  assert.match(html,/1 numaralı Merkez Binası/);
  for(const [slot,name] of [["1","Merkez"],["2","Kışla"],["3","Ahır"],["4","Demirci"],["5","Okul"],["6","Keresteci"],["7","Tapınak"],["8","Pazar"],["9","Okçu"]]){
    const markerStart=html.indexOf('data-building-slot="'+slot+'"');
    assert.notEqual(markerStart,-1);
    const markerEnd=html.indexOf("</button>",markerStart);
    assert.ok(markerEnd>markerStart);
    assert.ok(html.slice(markerStart,markerEnd).includes('class="building-label">'+name+'</span>'));
  }

  const expectedBuildingArt=[["1","/assets/seljuk-center-hero.svg"],["2","/assets/buildings/barracks-seljuk.svg"],["3","/assets/buildings/stable-seljuk.svg"],["4","/assets/buildings/blacksmith.svg"],["5","/assets/buildings/school.svg"],["6","/assets/buildings/lumberjack.svg"],["7","/assets/buildings/temple.svg"],["8","/assets/buildings/market.svg"],["9","/assets/buildings/archery.svg"]];
  for(const [slot,asset] of expectedBuildingArt){
    const markerStart=stageHtml.indexOf('data-building-slot="'+slot+'"');
    const markerEnd=stageHtml.indexOf("</button>",markerStart);
    const marker=stageHtml.slice(markerStart,markerEnd);
    assert.ok(marker.includes('class="building-marker-art" src="'+asset+'"'),"slot "+slot+" uses its own isometric building asset");
  }
  assert.ok(stageHtml.includes('class="wall-marker-art" src="/assets/buildings/wall.svg"'));
  const barracksArtResponse=await fetch(base+"/assets/buildings/barracks-seljuk.svg");
  assert.equal(barracksArtResponse.status,200);
  const barracksArt=await barracksArtResponse.text();
  assert.match(barracksArt,/<title id="title">Selçuklu kışlası<\/title>/);
  assert.match(barracksArt,/M48 104 160 43 160 91 72 139/);
  assert.match(barracksArt,/id="tiles"/);
  const stableArtResponse=await fetch(base+"/assets/buildings/stable-seljuk.svg");
  assert.equal(stableArtResponse.status,200);
  const stableArt=await stableArtResponse.text();
  assert.match(stableArt,/<title id="title">Selçuklu ahırı<\/title>/);
  assert.match(stableArt,/horse silhouette/);
  assert.match(stableArt,/id="tiles"/);
  const centerHeroResponse=await fetch(base+"/assets/seljuk-center-hero.svg");
  assert.equal(centerHeroResponse.status,200);
  const centerHeroSvg=await centerHeroResponse.text();
  assert.match(centerHeroSvg,/<svg[^>]*viewBox="0 0 512 420"/);
  assert.match(centerHeroSvg,/<title id="title">Selçuklu merkez sarayı<\/title>/);
  assert.match(centerHeroSvg,/id="tilework"/);

  const blacksmithResponse=await fetch(base+"/assets/buildings/blacksmith.svg");
  assert.equal(blacksmithResponse.status,200);
  const blacksmithSvg=await blacksmithResponse.text();
  assert.match(blacksmithSvg,/<title id="title">Selçuklu demircisi<\/title>/);
  assert.match(blacksmithSvg,/id="chimney"/);
  assert.match(blacksmithSvg,/id="forgeGlow"/);
  assert.match(blacksmithSvg,/id="anvil"/);
  assert.match(blacksmithSvg,/id="tiles"/);

  const schoolResponse=await fetch(base+"/assets/buildings/school.svg");
  assert.equal(schoolResponse.status,200);
  const schoolSvg=await schoolResponse.text();
  assert.match(schoolSvg,/<title id="title">Selçuklu medresesi<\/title>/);
  assert.match(schoolSvg,/<desc id="desc">Turkuaz çinili anıtsal taç kapısı/);
  assert.match(schoolSvg,/id="tilework"/);
  assert.match(schoolSvg,/id="dome"/);
  assert.match(schoolSvg,/viewBox="0 0 360 270"/);

  const marketResponse=await fetch(base+"/assets/buildings/market.svg");
  assert.equal(marketResponse.status,200);
  const marketSvg=await marketResponse.text();
  assert.match(marketSvg,/<title id="title">Selçuklu bedesteni<\/title>/);
  assert.match(marketSvg,/<desc id="desc">Turkuaz kubbeli taş bedesten/);
  assert.match(marketSvg,/id="tiles"/);
  assert.match(marketSvg,/id="teal"/);
  assert.match(marketSvg,/viewBox="0 0 360 270"/);

  const expectedPositions=[["1",53.68,51.25],["2",42.23,38.35],["3",67.92,59.54],["4",24.62,53.54],["5",72.69,44.7],["6",28.04,43.46],["7",60.15,38.31],["8",45.03,58.37],["9",78.9,52.57]];
  // Check the actual CSS marker dimensions at 320px and 375px phone widths.
  const mobileLayouts=[
    {width:320,height:480,centerWidth:50,centerHeight:44,markerWidth:28,markerHeight:24},
    {width:375,height:562.5,centerWidth:54,centerHeight:48,markerWidth:34,markerHeight:30}
  ];
  for(const layout of mobileLayouts){
    const mobileMarkers=expectedPositions.map(([slot,x,y])=>({
      slot,x,y,
      width:slot==="1"?layout.centerWidth:layout.markerWidth,
      height:slot==="1"?layout.centerHeight:layout.markerHeight
    }));
    for(let i=0;i<mobileMarkers.length;i++){
      for(let j=i+1;j<mobileMarkers.length;j++){
        const a=mobileMarkers[i],b=mobileMarkers[j];
        const dx=Math.abs(a.x-b.x)*layout.width/100;
        const dy=Math.abs(a.y-b.y)*layout.height/100;
        const overlaps=dx<(a.width+b.width)/2&&dy<(a.height+b.height)/2;
        assert.equal(overlaps,false,`mobile ${layout.width}px building markers ${a.slot} and ${b.slot} must not overlap`);
      }
    }
  }
  for(const [slot,x,y] of expectedPositions){
    const markerStart=html.indexOf('data-building-slot="'+slot+'"');
    const markerEnd=html.indexOf("</button>",markerStart);
    assert.ok(html.slice(markerStart,markerEnd).includes('style="left:'+x+'%;top:'+y+'%"'));
  }

  // Building markers must overlay the image itself, not flow after it.
  const styles=await fetch(base+"/app.css?v=20261125-mobile-markers-1");
  assert.equal(styles.status,200);
  const css=await styles.text();
  assert.ok(css.includes(".ranking-method-note{"));
  assert.ok(css.includes(".city-frame{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:2/3;max-height:min(67dvh,760px);min-height:410px;"));
  assert.ok(css.includes(".city-stage{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:100%;height:100%;"));
  assert.ok(css.includes(".city-art{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:fill;"));
  
  assert.ok(css.includes(".city-frame.is-zoomed{touch-action:none}"));
  assert.ok(css.includes(".village-camera-controls{position:absolute;z-index:5;"));
  assert.ok(css.includes(".building-numbers{position:absolute;inset:0;pointer-events:none}"));
  assert.ok(css.includes(".building-number.is-center{width:clamp(54px,14vw,82px);height:clamp(48px,12vw,72px);background:transparent}"));
  assert.ok(css.includes(".building-number.is-center .building-marker-art{filter:drop-shadow(0 3px 5px #071008d9) drop-shadow(0 0 7px #d5ad5a66)}"));
  assert.ok(css.includes(".building-number.is-center .building-label{top:auto;bottom:calc(100% + 1px)}"));
  assert.match(css,/\.wall-number\{[^}]*left:50%[^}]*top:7%/);
  assert.ok(css.includes(".building-number{position:absolute;transform:translate(-50%,-50%);"));
  assert.ok(css.includes("@media(max-width:360px){\n  .building-number{width:28px;height:24px}\n  .building-number.is-center{width:50px;height:44px}"));
  assert.ok(css.includes(".building-index{top:-2px;right:-2px;width:14px;height:14px;font-size:9px}"));

  assert.ok(!css.includes(".wall-position-tools{"));
  assert.ok(css.includes(".wall-number{pointer-events:auto!important"));
  assert.ok(!css.includes(".wall-position-editing"));
  assert.ok(css.includes(".building-label{position:absolute;"));
  assert.ok(css.includes(".building-marker-art{") && css.includes("object-fit:contain"));
  assert.ok(css.includes(".building-number.is-selected::before"));
  assert.ok(css.includes(".building-number.is-selected .building-marker-art"));
  assert.ok(css.includes(".building-number.is-upgrading::after"));
  assert.ok(css.includes("conic-gradient(#35c46b var(--upgrade-progress,0%),#314b36 var(--upgrade-progress,0%))"));
  assert.ok(css.includes(".building-number.is-upgrading .building-marker-art{z-index:1}"));

  assert.ok(css.includes(".building-index{position:absolute;"));
  assert.ok(css.includes("font:700 7px/1.2 Arial,sans-serif"));
  assert.ok(!css.includes(".city-frame{max-height:700px}"));
  assert.ok(!css.includes(".city-frame{min-height:360px;max-height:58dvh}"));
  assert.match(html,/img class="dialog-emblem" id="building-emblem"[^>]*src="\/assets\/seljuk-center\.svg"/);
  assert.match(html,/id="building-upgrade-tracker"/);
  assert.match(html,/id="building-upgrade-list"/);
  assert.match(html,/id="map-view" hidden/);
  assert.match(html,/id="worker-count" type="number"[^>]*max="1800"/);
  assert.match(html,/id="assign-workers"/);
  assert.match(html,/id="worker-status"/);
  assert.match(html,/id="production-worker-total"/);
  assert.match(html,/id="production-worker-free"/);
  assert.match(html,/id="recall-workers"/);
  assert.equal((html.match(/data-resource="(?:grain|wood|stone)"/g)||[]).length,0);

  const script=await fetch(base+"/app.js?v=20261124-coordinate-inspector-1");
  assert.equal(script.status,200);
  const appScript=await script.text();
  assert.match(appScript,/const BUILDING_ART=\{\s*"1":"\/assets\/seljuk-center-hero\.svg"/,"dynamic building refresh keeps the large central palace artwork");
  assert.doesNotMatch(appScript,/mapHeading\.after\(bottomNav\)/);
  assert.doesNotMatch(appScript,/mapView\.insertBefore\(bottomNav,mapView\.firstChild\)/);
  assert.match(appScript,/Keep the main navigation in its original document position/);
  assert.match(appScript,/data-faction-choice/);
  assert.match(appScript,/function renderBattleReports\(attacks\)/);
  assert.match(appScript,/function openBattleReports\(\)/);
  assert.match(appScript,/api\/game\/attacks/);
  assert.match(appScript,/neutral-regions\/reports/);
  assert.ok(appScript.includes('from "./village-camera.js"'));
  assert.ok(appScript.includes('from "./village-selection.js"'));
  assert.ok(appScript.includes('from "./village-upgrade-progress.js"'));
  assert.match(appScript,/function renderBuildingUpgradeProgress\(\)/);
  assert.match(appScript,/calculateVillageUpgradeProgress\(upgrade,now\)/);
  const upgradeModule=await fetch(base+"/village-upgrade-progress.js");
  assert.equal(upgradeModule.status,200);
  assert.match(await upgradeModule.text(),/export function calculateVillageUpgradeProgress/);
  assert.ok(appScript.includes('applyVillageSelection(document.querySelectorAll("[data-building-slot]"), null)'));
  assert.ok(appScript.includes('applyVillageSelection(document.querySelectorAll("[data-building-slot]"),slot)'));
  const selectionModule=await fetch(base+"/village-selection.js");
  assert.equal(selectionModule.status,200);
  assert.match(await selectionModule.text(),/export function applyVillageSelection/);
  assert.match(appScript,/pointerdown/);
  assert.match(appScript,/pointermove/);
  assert.match(appScript,/calculateVillagePinch/);
  assert.match(appScript,/function renderVillageCamera\(\)/);
  assert.ok(appScript.includes("function fitVillageImage()"));
  assert.ok(appScript.includes("villageImage.naturalWidth"));
  assert.ok(appScript.includes("new ResizeObserver(fitVillageImage)"));
  assert.match(appScript,/function renderUpgradeTracker\(\)/);
  assert.doesNotMatch(appScript,/wallPosition|WALL_POSITION_KEY/);
  assert.match(appScript,/setInterval\(\(\)=>\{updateUpgradeTracking\(\);renderBuildingUpgradeProgress\(\);updateWallUpgradeCountdown\(\);\},1000\)/);
  assert.match(appScript,/function updateWallUpgradeCountdown\(\)/);
  assert.match(appScript,/gameWall\?\.upgrade\?\[\{slot:"wall"/);
  assert.match(appScript,/renderUpgradeTracker\(\);wallMessage\.textContent="Sur yükseltmesi başladı/);
  assert.match(html,/Ordu Birlikleri/);
  assert.match(html,/id="army-unit-detail"/);
  assert.match(html,/id="army-unit-back"/);
  assert.match(html,/id="army-upgrade-dialog"/);
  assert.match(appScript,/id="army-upgrade-open"/);
  assert.match(appScript,/function renderArmyUnitDetail\(unitId\)/);
  assert.match(appScript,/unit\.armyUpgradeBonuses\|\|\{\}/);
  assert.match(appScript,/statWithBonus\(attackBase,attackBonus\)/);
  assert.match(appScript,/statWithBonus\(infantryDefenseBase,infantryDefenseBonus\)/);
  assert.match(appScript,/statWithBonus\(cavalryDefenseBase,cavalryDefenseBonus\)/);
  assert.match(appScript,/data-select-unit/);
  assert.match(appScript,/data-recruit-unit/);
  assert.match(appScript,/function renderArmyUpgradeCatalog\(\)/);
  assert.match(appScript,/Piyade Saldırısı/);
  assert.match(appScript,/Piyade Savunması/);
  assert.match(appScript,/Atlı Savunması/);
  assert.match(appScript,/data-army-upgrade/);
  assert.match(appScript,/\/api\/game\/army\/upgrade/);
  assert.match(appScript,/\/api\/game\/army\/recruit/);
  assert.doesNotMatch(html,/army-management-tabs/);
  assert.match(appScript,/const INITIAL_WORKER_POOL=1800/);
  assert.doesNotMatch(appScript,/WORKER_POOL=2800/);
  assert.match(appScript,/let workerProductionPerHour=100/);
  assert.match(appScript,/const MAX_RESOURCE_ASSIGNMENT_WORKERS=1000/);
  assert.match(appScript,/setServerClock\(state.serverNow\)/);
  assert.match(appScript,/function renderProductionDialog\(\)/);
  assert.match(appScript,/currentWorkerPool/);
  assert.match(appScript,/await refreshProductionState\(\);/);
  assert.match(appScript,/productionBreakdown/);
  assert.match(appScript,/productionNodeName/);
  assert.match(appScript,/Atlı birlikler işçi tüketmez/);
  assert.doesNotMatch(appScript,/stableNote|stableRate/);
  assert.match(appScript,/horses/);
  assert.match(appScript,/building-upgrade-count/);
  assert.match(appScript,/BUILDING_SLOT_TYPES/);
  assert.match(appScript,/const BUILDING_ART=\{/);
  assert.match(appScript,/buildingEmblem\.src=BUILDING_ART\[slot\]/);
  assert.match(appScript,/const art=node\.querySelector\("\.building-marker-art"\)/);
  assert.match(appScript,/art\.src=BUILDING_ART\[slot\]/);
  for(const assetPath of ["/assets/seljuk-center.svg","/assets/buildings/barracks-seljuk.svg","/assets/buildings/stable-seljuk.svg","/assets/buildings/blacksmith.svg","/assets/buildings/school.svg","/assets/buildings/lumberjack.svg","/assets/buildings/temple.svg","/assets/buildings/market.svg","/assets/buildings/archery.svg","/assets/buildings/wall.svg"]){
    const buildingAsset=await fetch(base+assetPath);
    assert.equal(buildingAsset.status,200,assetPath);
    assert.match(buildingAsset.headers.get("content-type"),/image\/svg\+xml/);
    const svg=await buildingAsset.text();
    assert.match(svg,/<svg\\b/);
    if(assetPath.endsWith("/archery.svg")){
      assert.match(svg,/aria-label="Selçuklu Okçu Ocağı ve talim alanı"/);
      assert.match(svg,/id="target-board"/);
      assert.match(svg,/id="bow-rack"/);
    }
  }
  assert.match(appScript,/node\.querySelector\("\.building-label"\)/);
  assert.match(appScript,/node\.querySelector\("\.building-index"\)/);
  assert.match(appScript,/building\.upgrade\?\.targetLevel/);
  assert.match(appScript,/levelBadge\.textContent=String\(displayedLevel\)/);
  assert.match(appScript,/"9":"archery"/);
  assert.ok(appScript.includes("/api/game/rankings"));
  assert.match(appScript,/umaykut-faction-v2/);
  assert.ok(appScript.includes('"/api/player/profile"'));
  assert.ok(appScript.includes('node.addEventListener("click",()=>{if(villageMarkerEditMode)return;openBuildingDialog(node.dataset.buildingSlot);})'));
  assert.ok(appScript.includes('function openBuildingDialog(slot)'));
  assert.match(appScript,/openFoundingDialog/);
  assert.match(appScript,/await loadGameState\(\)/);
  assert.match(appScript,/updateVillageName/);
  assert.match(appScript,/gokturk/);
  assert.match(appScript,/updateWorkerSummary/);
  assert.match(appScript,/umaykut-worker-state-v2/);
  assert.match(appScript,/localStorage\.setItem/);
  assert.match(appScript,/recallButton\.addEventListener/);
  assert.match(appScript,/MAX_RESOURCE_ASSIGNMENT_WORKERS=1000/);
  assert.match(appScript,/showScreen/);
  assert.match(appScript,/api\/auth\/session/);
  assert.match(appScript,/function applySettings\(\)/);
  assert.match(appScript,/function logoutAccount\(\)/);
  assert.match(appScript,/localStorage\.removeItem\(AUTH_TOKEN_KEY\)/);
  assert.doesNotMatch(html,/id="building-type"/);
  assert.doesNotMatch(appScript,/markerStorageKey|buildingTypeSelect|construct/);
  assert.match(appScript,/"4":"blacksmith"/);
  assert.match(appScript,/"5":"school"/);
  assert.match(appScript,/"6":"lumberyard"/);
  assert.match(appScript,/"7":"temple"/);
  assert.match(appScript,/const body=\{action:"upgrade",slot:selectedBuildingSlot\}/);
  assert.ok(!css.includes(".city-frame.marker-editing"));
  assert.ok(css.includes(".settings-dialog{"));
  assert.ok(css.includes(".bottom-nav{grid-template-columns:repeat(5,minmax(0,1fr))}"));
  assert.ok(css.includes(".reduce-motion *"));


  const asset=await fetch(base+"/assets/IMG-20261117-WA0073.jpg");
  assert.equal(asset.status,200);
  assert.match(asset.headers.get("content-type"),/image\/jpeg/);
  assert.ok(Number(asset.headers.get("content-length")) > 1_000_000);
  const bytes=new Uint8Array(await asset.arrayBuffer());
  assert.deepEqual(Array.from(bytes.slice(0,3)),[0xff,0xd8,0xff]);
});

test("resource bar uses the five matching isometric SVG icons and serves each asset", async (t) => {
  const server=createServer({ pool: null });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=`http://127.0.0.1:${server.address().port}`;
  const page=await fetch(base+"/");
  assert.equal(page.status,200);
  const html=await page.text();
  const resources=[
    ["gold","resource-gold"],["wood","resource-wood"],["grain","resource-food"],
    ["stone","resource-stone"],["iron","resource-iron"]
  ];
  for(const [asset,id] of resources){
    assert.match(html,new RegExp(`<span class="resource-icon" aria-hidden="true"><img src="/assets/resources/${asset}\\.svg" alt="" width="24" height="20"`));
    assert.match(html,new RegExp(`id="${id}"`));
    const response=await fetch(base+`/assets/resources/${asset}.svg`);
    assert.equal(response.status,200,`${asset} SVG must be served`);
    assert.ok((response.headers.get("content-type")||"").includes("image/svg+xml"));
    assert.ok((await response.text()).includes("<svg"));
  }
});

test("V2 serves all seven mapped Seljuk troop portraits", async (t) => {
  const server=createServer({ pool: null });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=`http://127.0.0.1:${server.address().port}`;
  const appResponse=await fetch(base+"/app.js");
  assert.equal(appResponse.status,200);
  const app=await appResponse.text();
  const portraits=[
    ["infantry","IMG-20261124-WA4122.jpg","Nefer"],
    ["archer","IMG-20261124-WA7363.jpg","Tirkendaz"],
    ["shield","IMG-20261124-WA0216.jpg","Kargılı"],
    ["guard","IMG-20261124-WA5709.jpg","Azap"],
    ["light_cavalry","IMG-20261124-WA2818.jpg","Akıncı"],
    ["mounted_archer","IMG-20261124-WA5083.jpg","Deli"],
    ["heavy_cavalry","IMG-20261124-WA1381.jpg","Sipahi"]
  ];
  for(const [unitId,file,name] of portraits){
    assert.ok(app.includes(`${unitId}:"${file}"`),`${name} maps to ${file}`);
    const image=await fetch(base+`/assets/factions/${file}`);
    assert.equal(image.status,200,`${file} is served`);
    assert.ok((image.headers.get("content-type")||"").includes("image/jpeg"));
  }
});
