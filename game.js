"use strict";

// ======================================================
// MX RACING 7.1 - BOUTIQUE MX ET KITS DECO
// ======================================================

const $ = id => document.getElementById(id);
const canvas = $("game");
const ctx = canvas.getContext("2d");
const preview = $("garage-preview");
const pctx = preview.getContext("2d");

let W = 0, H = 0, groundY = 0;
let lastTime = 0, cameraX = 0;
let running = false, raceFinished = false;
let countdown = 0, raceTime = 0, messageTimer = 0;
let crashCount = 0, championshipMode = false, careerMode = false;
let championshipRace = 0, championshipPoints = 0;
let currentTrack = null;
let obstacles = [], opponents = [], dust = [];
let raceStartTime = 0, startLights = 0, startGo = false;
let jumpCooldown = 0;
let raceAnimation = 0;
let shopCategory = "bikes";

const COLORS = {
  NOIR: "#171717",
  BLANC: "#eeeeee",
  VERT: "#b6ff00",
  ROUGE: "#ed2424",
  BLEU: "#1687ff"
};

const brands = {
  YAMAHA: "#1687ff",
  HONDA: "#ed2424",
  KTM: "#ff7200",
  KAWASAKI: "#68d900",
  GASGAS: "#e52c35"
};

const tracks = [
  {name:"ROOKIE TRACK", difficulty:"FACILE", description:"Un circuit idéal pour débuter.", length:4200, sky:"#78c9ec", ground:"#87633e", obstacles:[["TABLE",500,100],["DOUBLE",1000,130],["WHOOPS",1550,80],["RAMP",2200,140],["TABLE",3000,100],["DOUBLE",3650,130]]},
  {name:"DOUBLE TROUBLE", difficulty:"FACILE", description:"Enchaîne les doubles bosses.", length:4500, sky:"#7bc4e5", ground:"#785337", obstacles:[["DOUBLE",450,150],["DOUBLE",850,150],["TABLE",1450,100],["DOUBLE",2050,160],["WHOOPS",2750,85],["DOUBLE",3500,160]]},
  {name:"TABLETOP PARK", difficulty:"MOYEN", description:"Des tables et de longues réceptions.", length:4700, sky:"#87c7e9", ground:"#80603c", obstacles:[["TABLE",500,130],["TABLE",1100,150],["RAMP",1750,160],["TABLE",2450,160],["DOUBLE",3300,150],["TABLE",4000,160]]},
  {name:"WHOOPS ARENA", difficulty:"MOYEN", description:"Garde le rythme dans les whoops.", length:4800, sky:"#91c9e5", ground:"#765336", obstacles:[["WHOOPS",450,80],["RAMP",1150,130],["WHOOPS",1800,90],["DOUBLE",2600,150],["WHOOPS",3350,90],["RAMP",4100,140]]},
  {name:"TRIPLE CHALLENGE", difficulty:"MOYEN", description:"Des triples pour les pilotes rapides.", length:5000, sky:"#83bfe0", ground:"#795a39", obstacles:[["TRIPLE",550,170],["TABLE",1300,140],["DOUBLE",2050,160],["TRIPLE",2800,180],["WHOOPS",3700,90],["TABLE",4400,150]]},
  {name:"MOUNTAIN MX", difficulty:"DIFFICILE", description:"Un terrain vallonné et technique.", length:5200, sky:"#8bb9d0", ground:"#69513b", obstacles:[["RAMP",450,180],["DOUBLE",1200,160],["WHOOPS",1900,100],["TRIPLE",2700,180],["TABLE",3600,170],["RAMP",4500,190]]},
  {name:"RHYTHM FACTORY", difficulty:"DIFFICILE", description:"Enchaînements rapides et techniques.", length:5300, sky:"#78b7d4", ground:"#735438", obstacles:[["WHOOPS",500,100],["DOUBLE",1100,160],["TRIPLE",1800,180],["WHOOPS",2700,100],["DOUBLE",3500,170],["TRIPLE",4400,190]]},
  {name:"SKY JUMP", difficulty:"DIFFICILE", description:"De grandes rampes et de gros sauts.", length:5500, sky:"#75bde6", ground:"#78583b", obstacles:[["RAMP",600,220],["TABLE",1450,180],["RAMP",2300,230],["DOUBLE",3300,170],["RAMP",4200,230],["TABLE",5000,180]]},
  {name:"PRO CIRCUIT", difficulty:"EXPERT", description:"Un circuit complet pour les pros.", length:5700, sky:"#82b4d2", ground:"#6d5035", obstacles:[["TRIPLE",500,190],["WHOOPS",1300,100],["DOUBLE",2050,180],["RAMP",2850,210],["TABLE",3900,180],["TRIPLE",4850,200]]},
  {name:"MX WORLD CHAMPIONSHIP", difficulty:"EXPERT", description:"Le défi ultime du championnat.", length:6200, sky:"#77b5d8", ground:"#674a32", obstacles:[["RAMP",550,220],["TRIPLE",1350,200],["WHOOPS",2300,110],["DOUBLE",3150,190],["TRIPLE",4100,210],["RAMP",5200,240]]}
];

let selectedTrack = 0;

const bike = {
  x:120, y:0, speed:0, verticalSpeed:0, angle:0, angularSpeed:0,
  onGround:true, crashed:false, crashTimer:0, invincible:0,
  brand:"YAMAHA", color:"#b6ff00", number:959, model:"125",
  helmet:"NOIR", goggles:"VERT", gloves:"NOIR",
  suit:"NOIR", boots:"NOIR", leatt:false,
  deco:"deco-free",
  maxSpeed:680, acceleration:470, brakePower:700
};

const input = {gas:false, brake:false, left:false, right:false, jump:false};

// ======================================================
// CATALOGUE DE LA BOUTIQUE
// ======================================================

const shopItems = [
  // MOTOS
  {id:"bike-YAMAHA-125",category:"bikes",name:"YAMAHA 125",description:"Moto de départ. Parfaite pour débuter.",price:0,free:true,brand:"YAMAHA",model:"125"},
  {id:"bike-YAMAHA-250",category:"bikes",name:"YAMAHA 250",description:"Une cylindrée polyvalente.",price:1800,brand:"YAMAHA",model:"250"},
  {id:"bike-YAMAHA-450",category:"bikes",name:"YAMAHA 450",description:"Puissance maximale.",price:3200,brand:"YAMAHA",model:"450"},
  {id:"bike-HONDA-125",category:"bikes",name:"HONDA 125",description:"Une machine agile.",price:1500,brand:"HONDA",model:"125"},
  {id:"bike-HONDA-250",category:"bikes",name:"HONDA 250",description:"Une moto équilibrée.",price:2200,brand:"HONDA",model:"250"},
  {id:"bike-HONDA-450",category:"bikes",name:"HONDA 450",description:"Une grosse cylindrée.",price:3400,brand:"HONDA",model:"450"},
  {id:"bike-KTM-125",category:"bikes",name:"KTM 125",description:"Légère et nerveuse.",price:1600,brand:"KTM",model:"125"},
  {id:"bike-KTM-250",category:"bikes",name:"KTM 250",description:"Prête pour la compétition.",price:2400,brand:"KTM",model:"250"},
  {id:"bike-KTM-450",category:"bikes",name:"KTM 450",description:"Une vraie machine de course.",price:3600,brand:"KTM",model:"450"},
  {id:"bike-KAWASAKI-125",category:"bikes",name:"KAWASAKI 125",description:"Une moto vive.",price:1600,brand:"KAWASAKI",model:"125"},
  {id:"bike-KAWASAKI-250",category:"bikes",name:"KAWASAKI 250",description:"Équilibre et vitesse.",price:2400,brand:"KAWASAKI",model:"250"},
  {id:"bike-KAWASAKI-450",category:"bikes",name:"KAWASAKI 450",description:"Puissance et performance.",price:3600,brand:"KAWASAKI",model:"450"},
  {id:"bike-GASGAS-125",category:"bikes",name:"GASGAS 125",description:"Une moto dynamique.",price:1600,brand:"GASGAS",model:"125"},
  {id:"bike-GASGAS-250",category:"bikes",name:"GASGAS 250",description:"Pour les pilotes rapides.",price:2400,brand:"GASGAS",model:"250"},
  {id:"bike-GASGAS-450",category:"bikes",name:"GASGAS 450",description:"Une cylindrée puissante.",price:3600,brand:"GASGAS",model:"450"},

  // KITS DECO ORIGINAUX ET STYLES INSPIRES
  {id:"deco-free",category:"decos",name:"MX RACING BASIC",description:"Le kit déco offert au départ.",price:0,free:true,a:"#b6ff00",b:"#171717"},
  {id:"deco-monster",category:"decos",name:"ENERGY GREEN",description:"Style racing vert et noir inspiré des paddocks.",price:650,a:"#b6ff00",b:"#101010"},
  {id:"deco-redbull",category:"decos",name:"RACING BLUE",description:"Style compétition bleu et rouge.",price:750,a:"#1687ff",b:"#ed2424"},
  {id:"deco-rockstar",category:"decos",name:"ROCKSTAR BLACK",description:"Style noir et jaune agressif.",price:800,a:"#f5d000",b:"#111111"},
  {id:"deco-fire",category:"decos",name:"FIRE EDITION",description:"Un look rouge et orange.",price:550,a:"#ff3b18",b:"#ff9b00"},
  {id:"deco-ice",category:"decos",name:"ICE EDITION",description:"Un style blanc et bleu.",price:600,a:"#eafaff",b:"#1687ff"},
  {id:"deco-dufour",category:"decos",name:"DUFOUR RACING",description:"Création exclusive MX RACING.",price:1000,a:"#b6ff00",b:"#1687ff"},
  {id:"deco-gold",category:"decos",name:"GOLD ELITE",description:"Une déco noire et dorée.",price:1200,a:"#f5c542",b:"#171717"},
  {id:"deco-purple",category:"decos",name:"PURPLE NIGHT",description:"Un kit violet et noir.",price:700,a:"#a34cff",b:"#171717"},

  // TENUES COMPLETES
  {id:"gear-free",category:"gear",name:"TENUE MX BASIC",description:"Casque, lunettes, gants, combinaison et bottes.",price:0,free:true,color:"NOIR",helmet:"NOIR"},
  {id:"gear-green",category:"gear",name:"TENUE GREEN",description:"Une tenue complète vert et noir.",price:500,color:"VERT",helmet:"NOIR"},
  {id:"gear-red",category:"gear",name:"TENUE RED",description:"Une tenue complète rouge et noir.",price:500,color:"ROUGE",helmet:"NOIR"},
  {id:"gear-blue",category:"gear",name:"TENUE BLUE",description:"Une tenue complète bleue.",price:500,color:"BLEU",helmet:"BLANC"},
  {id:"gear-white",category:"gear",name:"TENUE WHITE",description:"Une tenue complète blanche.",price:600,color:"BLANC",helmet:"BLANC"}
];

const defaultSave = {
  races:0, wins:0, podiums:0, crashes:0,
  bestTime:null, totalDistance:0,
  mx:0, xp:0, level:1, careerRace:0, careerPoints:0,
  ownedItems:["bike-YAMAHA-125","deco-free","gear-free"],
  selectedDeco:"deco-free"
};

function loadSave() {
  try {
    const old = JSON.parse(localStorage.getItem("mxracing_save_v7")) || {};
    const current = JSON.parse(localStorage.getItem("mxracing_save_v71")) || {};
    const data = {...defaultSave,...old,...current};

    // Migration des anciens crédits vers la monnaie MX.
    if (typeof current.mx !== "number" && typeof old.credits === "number") {
      data.mx = old.credits;
    }

    data.ownedItems = Array.isArray(data.ownedItems)
      ? data.ownedItems
      : [...defaultSave.ownedItems];

    for (const id of defaultSave.ownedItems) {
      if (!data.ownedItems.includes(id)) data.ownedItems.push(id);
    }

    if (!data.selectedDeco) data.selectedDeco = "deco-free";
    return data;
  } catch(e) {
    return {...defaultSave,ownedItems:[...defaultSave.ownedItems]};
  }
}

let saveData = loadSave();

function saveProgress() {
  try {
    localStorage.setItem("mxracing_save_v71",JSON.stringify(saveData));
  } catch(e) {
    console.warn("Sauvegarde indisponible",e);
  }
}

function owns(id) {
  return saveData.ownedItems.includes(id);
}

function walletText() {
  return `${saveData.mx} MX`;
}

function updateWallets() {
  ["menu-wallet","garage-wallet","shop-wallet","race-wallet"].forEach(id => {
    const el = $(id);
    if (el) el.textContent = walletText();
  });
}

function addMX(amount) {
  saveData.mx += amount;
  saveProgress();
  updateWallets();
}

function addXP(amount) {
  saveData.xp += amount;
  while (saveData.xp >= saveData.level * 250) {
    saveData.xp -= saveData.level * 250;
    saveData.level++;
    addMX(100);
    showMessage("NIVEAU " + saveData.level + " !");
  }
  saveProgress();
}

function updateCareerScreen() {
  $("career-info").innerHTML = `
    <div class="data-grid">
      <div class="data-card"><strong>${saveData.level}</strong><small>NIVEAU PILOTE</small></div>
      <div class="data-card"><strong>${saveData.mx} MX</strong><small>PORTEFEUILLE</small></div>
      <div class="data-card"><strong>${saveData.careerPoints}</strong><small>POINTS CARRIÈRE</small></div>
      <div class="data-card"><strong>${saveData.careerRace}/10</strong><small>COURSES EFFECTUÉES</small></div>
    </div>
    EXPÉRIENCE : ${saveData.xp} / ${saveData.level * 250}
  `;
  $("career-rewards").textContent =
    "Termine les courses pour gagner des MX, de l'expérience et des points.";
}

function updateStatsScreen() {
  $("stats-content").innerHTML = `
    <div class="data-grid">
      <div class="data-card"><strong>${saveData.races}</strong><small>COURSES</small></div>
      <div class="data-card"><strong>${saveData.wins}</strong><small>VICTOIRES</small></div>
      <div class="data-card"><strong>${saveData.podiums}</strong><small>PODIUMS</small></div>
      <div class="data-card"><strong>${saveData.crashes}</strong><small>CHUTES</small></div>
      <div class="data-card"><strong>${saveData.mx} MX</strong><small>PORTEFEUILLE</small></div>
      <div class="data-card"><strong>${saveData.level}</strong><small>NIVEAU</small></div>
    </div>
    MEILLEUR TEMPS : ${saveData.bestTime === null ? "--:--" : formatTime(saveData.bestTime)}<br>
    DISTANCE TOTALE : ${(saveData.totalDistance / 1000).toFixed(1)} km
  `;
}

// ======================================================
// AFFICHAGE ET DIMENSIONS
// ======================================================

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1,2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W*dpr);
  canvas.height = Math.floor(H*dpr);
  canvas.style.width = W+"px";
  canvas.style.height = H+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  groundY = H*.72;
}
window.addEventListener("resize",resize);
resize();

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s=>s.classList.add("hidden"));
  if (id) $(id).classList.remove("hidden");
}

function showMenu() {
  running = false;
  $("hud").classList.add("hidden");
  $("touch-controls").classList.add("hidden");
  $("start-gate").classList.add("hidden");
  $("race-message").textContent = "";
  showScreen("main-menu");
  updateCareerScreen();
  updateStatsScreen();
  updateWallets();
}

function showMessage(text,duration=1.5) {
  $("race-message").textContent = text;
  messageTimer = duration;
}

function formatTime(seconds) {
  const m = Math.floor(seconds/60);
  const s = (seconds%60).toFixed(2).padStart(5,"0");
  return String(m).padStart(2,"0")+":"+s;
}

// ======================================================
// CIRCUITS
// ======================================================

function buildTrackSelector() {
  const select = $("track-select");
  select.innerHTML = "";
  tracks.forEach((track,i)=>{
    const option = document.createElement("option");
    option.value = i;
    option.textContent = `${String(i+1).padStart(2,"0")} - ${track.name}`;
    select.appendChild(option);
  });
  select.value = selectedTrack;
  updateTrackDescription();
}

function updateTrackDescription() {
  selectedTrack = Number($("track-select").value)||0;
  const t = tracks[selectedTrack];
  $("track-description").textContent = `${t.difficulty} · ${t.description}`;
}

$("track-select").addEventListener("change",updateTrackDescription);

function prepareTrack() {
  currentTrack = tracks[selectedTrack];
  obstacles = currentTrack.obstacles.map(([type,x,height],i)=>({
    type,x,height,
    width:type==="WHOOPS"?260:type==="TRIPLE"?230:190,
    id:i
  }));
}

// ======================================================
// BOUTIQUE MX
// ======================================================

function renderShop(category=shopCategory) {
  shopCategory = category;
  document.querySelectorAll(".shop-tab").forEach(tab=>{
    tab.classList.toggle("active",tab.dataset.category===category);
  });

  const container = $("shop-items");
  container.innerHTML = "";

  shopItems.filter(item=>item.category===category).forEach(item=>{
    const owned = owns(item.id);
    const card = document.createElement("article");
    card.className = "shop-item";

    if (category==="decos") {
      const swatch = document.createElement("div");
      swatch.className = "kit-swatch";
      swatch.style.setProperty("--kit-a",item.a);
      swatch.style.setProperty("--kit-b",item.b);
      card.appendChild(swatch);
    }

    const title = document.createElement("h3");
    title.textContent = item.name;
    card.appendChild(title);

    const description = document.createElement("p");
    description.textContent = item.description;
    card.appendChild(description);

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = item.free ? "OFFERT" : `${item.price} MX`;
    card.appendChild(price);

    const button = document.createElement("button");
    button.textContent = owned ? "DÉJÀ POSSÉDÉ" : item.free ? "RÉCUPÉRER" : "ACHETER";
    if (owned) button.classList.add("owned");
    button.disabled = owned;
    button.addEventListener("click",()=>purchaseItem(item.id));
    card.appendChild(button);

    container.appendChild(card);
  });

  updateWallets();
}

function purchaseItem(id) {
  const item = shopItems.find(x=>x.id===id);
  if (!item) return;
  if (owns(id)) {
    showMessage("DÉJÀ POSSÉDÉ !");
    return;
  }
  if (saveData.mx < item.price) {
    showMessage("PAS ASSEZ DE MX !");
    return;
  }

  if (!item.free) saveData.mx -= item.price;
  saveData.ownedItems.push(id);

  if (item.category==="bikes") {
    bike.brand = item.brand;
    bike.model = item.model;
    $("bike-brand").value = item.brand;
    $("bike-model").value = item.model;
  }

  if (item.category==="decos") {
    saveData.selectedDeco = item.id;
    bike.deco = item.id;
    $("deco-kit").value = item.id;
  }

  if (item.category==="gear") {
    bike.helmet = item.helmet;
    bike.goggles = item.color;
    bike.gloves = item.color;
    bike.suit = item.color;
    bike.boots = item.color;
    $("helmet").value = item.helmet;
    $("goggles").value = item.color;
    $("gloves").value = item.color;
    $("suit").value = item.color;
    $("boots").value = item.color;
  }

  saveProgress();
  updateWallets();
  renderShop(shopCategory);
  updateGarageSummary();
  showMessage(item.free ? "ARTICLE RÉCUPÉRÉ !" : "ACHAT EFFECTUÉ !");
}

document.querySelectorAll(".shop-tab").forEach(tab=>{
  tab.addEventListener("click",()=>renderShop(tab.dataset.category));
});

$("shop-button").addEventListener("click",()=>{
  renderShop("bikes");
  showScreen("shop-screen");
});

$("garage-shop").addEventListener("click",()=>{
  renderShop("bikes");
  showScreen("shop-screen");
});

$("shop-garage").addEventListener("click",()=>{
  updateGarageSummary();
  showScreen("garage-screen");
});

$("result-shop").addEventListener("click",()=>{
  renderShop("bikes");
  showScreen("shop-screen");
});

// ======================================================
// GARAGE ET PERSONNALISATION
// ======================================================

function getBikeItem(brand,model) {
  return shopItems.find(item=>
    item.category==="bikes" &&
    item.brand===brand &&
    item.model===model
  );
}

function populateDecoSelect() {
  const select = $("deco-kit");
  select.innerHTML = "";
  shopItems.filter(item=>item.category==="decos" && owns(item.id)).forEach(item=>{
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    select.appendChild(option);
  });
  select.value = owns(saveData.selectedDeco) ? saveData.selectedDeco : "deco-free";
}

function readGarage() {
  const brand = $("bike-brand").value;
  const model = $("bike-model").value;
  const bikeItem = getBikeItem(brand,model);

  if (!bikeItem || !owns(bikeItem.id)) {
    showMessage("MOTO NON POSSÉDÉE !");
    const ownedBike = shopItems.find(item=>
      item.category==="bikes" && owns(item.id)
    );
    $("bike-brand").value = ownedBike.brand;
    $("bike-model").value = ownedBike.model;
  }

  bike.brand = $("bike-brand").value;
  bike.model = $("bike-model").value;
  bike.color = $("bike-color").value;
  bike.number = Math.max(1,Math.min(999,Number($("bike-number").value)||1));
  bike.helmet = $("helmet").value;
  bike.goggles = $("goggles").value;
  bike.gloves = $("gloves").value;
  bike.suit = $("suit").value;
  bike.boots = $("boots").value;
  bike.leatt = $("leatt-brace").checked;

  const decoId = $("deco-kit").value;
  bike.deco = owns(decoId) ? decoId : "deco-free";
  saveData.selectedDeco = bike.deco;

  bike.maxSpeed = bike.model==="125"?680:bike.model==="250"?730:780;
  bike.acceleration = bike.model==="125"?470:bike.model==="250"?450:430;
}

function updateGarageSummary() {
  populateDecoSelect();
  readGarage();
  $("garage-summary").textContent =
    `${bike.brand} ${bike.model} · NUMÉRO ${bike.number} · ${getDecoName(bike.deco)}`;
  drawGaragePreview();
  updateWallets();
}

function getDeco(id) {
  return shopItems.find(item=>item.id===id) || shopItems[16];
}

function getDecoName(id) {
  return getDeco(id).name;
}

function drawGaragePreview() {
  const w = preview.width, h = preview.height;
  pctx.clearRect(0,0,w,h);
  const sky = pctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,"#416477");
  sky.addColorStop(1,"#172126");
  pctx.fillStyle = sky;
  pctx.fillRect(0,0,w,h);
  pctx.fillStyle = "#30352c";
  pctx.fillRect(0,245,w,85);
  pctx.fillStyle = "#b6ff00";
  pctx.fillRect(0,245,w,3);
drawBikeShape(pctx,300,215,1.35,bike.color,bike.number,bike.suit,bike.helmet,0,false,bike.deco);  pctx.fillStyle = "#fff";
  pctx.font = "bold 20px Arial";
  pctx.fillText(`${bike.brand} ${bike.model}`,20,30);
  pctx.font = "bold 13px Arial";
  pctx.fillStyle = "#b6ff00";
  pctx.fillText(getDecoName(bike.deco),20,52);
}

document.querySelectorAll("#garage-screen select:not(#deco-kit), #garage-screen input").forEach(el=>{
  el.addEventListener("input",updateGarageSummary);
  el.addEventListener("change",updateGarageSummary);
});

$("bike-brand").addEventListener("change",()=>{
  const item = getBikeItem($("bike-brand").value,$("bike-model").value);
  if (!item || !owns(item.id)) {
    const available = shopItems.find(x=>
      x.category==="bikes" && x.brand===$("bike-brand").value && owns(x.id)
    );
    if (available) $("bike-model").value = available.model;
    else {
      showMessage("ACHÈTE CETTE MOTO EN BOUTIQUE !");
      const owned = shopItems.find(x=>x.category==="bikes"&&owns(x.id));
      $("bike-brand").value = owned.brand;
      $("bike-model").value = owned.model;
    }
  }
  updateGarageSummary();
});

$("bike-model").addEventListener("change",()=>{
  const item = getBikeItem($("bike-brand").value,$("bike-model").value);
  if (!item || !owns(item.id)) {
    showMessage("ACHÈTE CETTE MOTO EN BOUTIQUE !");
    const owned = shopItems.find(x=>x.category==="bikes"&&owns(x.id));
    $("bike-brand").value = owned.brand;
    $("bike-model").value = owned.model;
  }
  updateGarageSummary();
});

$("deco-kit").addEventListener("change",()=>{
  bike.deco = $("deco-kit").value;
  saveData.selectedDeco = bike.deco;
  saveProgress();
  updateGarageSummary();
});

$("save-garage").addEventListener("click",()=>{
  readGarage();
  saveProgress();
  showMessage("GARAGE ENREGISTRÉ !");
  drawGaragePreview();
});

// ======================================================
// MENU
// ======================================================

$("play-button").addEventListener("click",()=>{
  championshipMode = false;
  careerMode = false;
  selectedTrack = Number($("track-select").value)||0;
  startRace();
});

$("garage-button").addEventListener("click",()=>{
  updateGarageSummary();
  showScreen("garage-screen");
});

$("career-button").addEventListener("click",()=>{
  updateCareerScreen();
  showScreen("career-screen");
});

$("stats-button").addEventListener("click",()=>{
  updateStatsScreen();
  showScreen("stats-screen");
});

$("championship-button").addEventListener("click",()=>{
  updateChampionshipScreen();
  showScreen("championship-screen");
});

$("career-start").addEventListener("click",()=>{
  careerMode = true;
  championshipMode = false;
  if (saveData.careerRace>=10) {
    saveData.careerRace=0;
    saveData.careerPoints=0;
    saveProgress();
  }
  selectedTrack=saveData.careerRace;
  startRace();
});

$("start-championship").addEventListener("click",()=>{
  championshipMode=true;
  careerMode=false;
  championshipRace=0;
  championshipPoints=0;
  selectedTrack=0;
  startRace();
});

document.querySelectorAll(".back-button").forEach(b=>b.addEventListener("click",showMenu));
$("menu-button").addEventListener("click",showMenu);

$("reset-stats").addEventListener("click",()=>{
  if (!confirm("Effacer toutes les statistiques, les MX et les achats ?")) return;
  saveData = {...defaultSave,ownedItems:[...defaultSave.ownedItems]};
  bike.deco="deco-free";
  saveProgress();
  updateStatsScreen();
  updateCareerScreen();
  updateWallets();
  updateGarageSummary();
});

// ======================================================
// CHAMPIONNAT
// ======================================================

function updateChampionshipScreen() {
  let html="<p>10 circuits · 4 pilotes · Un seul champion.</p>";
  tracks.forEach((t,i)=>{
    html+=`<p>${i+1}. ${t.name} <small>— ${t.difficulty}</small></p>`;
  });
  $("championship-info").innerHTML=html;
}

// ======================================================
// DÉPART ET GRILLE
// ======================================================

function startRace() {
  readGarage();
  prepareTrack();

  raceFinished=false;
  running=true;
  raceTime=0;
  raceStartTime=0;
  crashCount=0;
  cameraX=0;
  startLights=0;
  startGo=false;
  countdown=4;
  jumpCooldown=0;
  dust=[];

  bike.x=120;
  bike.speed=0;
  bike.verticalSpeed=0;
  bike.angle=0;
  bike.angularSpeed=0;
  bike.onGround=true;
  bike.crashed=false;
  bike.crashTimer=0;
  bike.invincible=0;
  bike.y=groundHeight(bike.x)-25;

  // ==========================================
  // MX RACING 7.2 - ADVERSAIRES IA INTELLIGENTS
  // ==========================================

  const names = ["ALEX", "MATEO", "LUCAS"];
  const colors = ["#1687ff", "#ed2424", "#ff7200"];

  const difficulty = {
    "FACILE": 0.91,
    "MOYEN": 0.98,
    "DIFFICILE": 1.04,
    "EXPERT": 1.09
  };

  const level = difficulty[currentTrack.difficulty] || 1;

  opponents = names.map((name, i) => ({
    name,
    color: colors[i],
    brand: ["YAMAHA", "HONDA", "KTM"][i],

    distance: 80 + i * 55,
    speed: 0,

    skill: [0.96, 1.00, 1.04][i] * level,
    aggression: [0.35, 0.90, 0.60][i],
    consistency: [0.96, 0.84, 0.99][i],

    maxSpeed: bike.maxSpeed * [0.94, 1.00, 1.04][i] * level,

    angle: 0,
    angularSpeed: 0,

    y: groundHeight(80 + i * 55) - 25,
    verticalSpeed: 0,
    onGround: true,

    jumpCooldown: 0,
    airborne: 0,

    reaction: Math.random() * 1.5,
    variation: 0
  }));

  Object.keys(input).forEach(k=>input[k]=false);

  showScreen(null);
  $("hud").classList.remove("hidden");
  $("touch-controls").classList.remove("hidden");
  $("start-gate").classList.remove("hidden");
  $("race-message").textContent="";
  updateHUD();
  updateWallets();
  lastTime=performance.now();
  requestAnimationFrame(loop);
}

function updateStartGate(dt) {
  countdown-=dt;
  const lights=document.querySelectorAll(".gate-light");
  const elapsed=4-countdown;
  const lit=Math.min(4,Math.floor(elapsed));
  lights.forEach((light,i)=>{
    light.classList.toggle("active",i<lit&&elapsed<4);
    light.classList.remove("green");
  });

  if (countdown>0) {
    $("gate-countdown").textContent=Math.ceil(countdown);
    return;
  }

  if (!startGo) {
    startGo=true;
    startLights=1;
    lights.forEach(light=>{
      light.classList.remove("active");
      light.classList.add("green");
    });
    $("gate-countdown").textContent="GO !";
    showMessage("GO !",1.1);
    raceStartTime=performance.now();
  }

  if (countdown < -1.2) $("start-gate").classList.add("hidden");
}

// ======================================================
// PHYSIQUE ARCADE ET TERRAIN
// ======================================================

function smooth(a,b,t) {
  t=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return t*t*(3-2*t);
}

function obstacleHeightAt(ob,x) {
  const t=(x-ob.x)/ob.width;
  if (t<=0||t>=1) return 0;

  if (ob.type==="WHOOPS") return Math.max(0,Math.sin(t*Math.PI*5))*27;

  const peak=ob.height;
  if (ob.type==="RAMP") return peak*smooth(0,.65,t)*(1-smooth(.78,1,t));
  if (ob.type==="DOUBLE") return peak*Math.max(0,1-Math.abs(t-.5)*3.1);
  if (ob.type==="TRIPLE") {
    return peak*Math.max(
      0,
      1-Math.abs(t-.18)*5,
      1-Math.abs(t-.5)*5,
      1-Math.abs(t-.82)*5
    );
  }
  return peak*Math.sin(Math.PI*t);
}

function groundHeight(x) {
  let y=groundY+Math.sin(x*.003)*5+Math.sin(x*.009)*2;
  for (const ob of obstacles) y-=obstacleHeightAt(ob,x);
  return y;
}

function findLaunch(x) {
  for (const ob of obstacles) {
    if (ob.type==="WHOOPS") continue;
    const start=ob.x;
    const launchPoint=ob.x+ob.width*.28;
    if (x>=start-8&&x<=launchPoint) {
      const current=obstacleHeightAt(ob,x);
      const ahead=obstacleHeightAt(ob,x+22);
      if (ahead-current>1.8) return {power:Math.min(1.4,(ahead-current)/15)};
    }
  }
  return null;
}

function updateBike(dt) {
  if (bike.crashed) {
    bike.crashTimer-=dt;
    bike.speed=Math.max(0,bike.speed-450*dt);
    if (bike.crashTimer<=0) {
      bike.crashed=false;
      bike.invincible=1;
      bike.speed=170;
      bike.angle=0;
      bike.verticalSpeed=0;
      bike.y=groundHeight(bike.x)-25;
      bike.onGround=true;
      showMessage("C'EST REPARTI !");
    }
    return;
  }

  if (bike.invincible>0) bike.invincible-=dt;
  if (jumpCooldown>0) jumpCooldown-=dt;

  if (input.gas&&startGo) bike.speed+=bike.acceleration*dt;
  else if (!input.gas) bike.speed-=100*dt;

  if (input.brake) bike.speed-=bike.brakePower*dt;
  bike.speed=Math.max(0,Math.min(bike.maxSpeed,bike.speed));

  if (input.left) bike.angularSpeed-=3.2*dt;
  if (input.right) bike.angularSpeed+=3.2*dt;
  bike.angularSpeed*=Math.pow(.07,dt);
  bike.angle+=bike.angularSpeed;

  if (input.jump&&bike.onGround&&bike.speed>100&&jumpCooldown<=0&&startGo) {
    bike.verticalSpeed=-390-bike.speed*.18;
    bike.onGround=false;
    jumpCooldown=.45;
  }

  const launch=findLaunch(bike.x);
  if (launch&&bike.onGround&&bike.speed>170&&jumpCooldown<=0&&startGo) {
    bike.verticalSpeed=-Math.min(620,270+bike.speed*.25+launch.power*110);
    bike.onGround=false;
    jumpCooldown=.75;
  }

  if (startGo) bike.x+=bike.speed*dt;
  cameraX=Math.max(0,bike.x-W*.28);

  if (!bike.onGround) {
    bike.verticalSpeed+=900*dt;
    bike.y+=bike.verticalSpeed*dt;
    bike.angle+=bike.angularSpeed*dt;

    const floor=groundHeight(bike.x)-25;
    if (bike.y>=floor&&bike.verticalSpeed>0) {
      const impact=bike.verticalSpeed;
      bike.y=floor;
      bike.verticalSpeed=0;
      bike.onGround=true;

      if (Math.abs(bike.angle)>1.12&&impact>180) crash();
      else {
        bike.angle*=.35;
        bike.angularSpeed*=.25;
        if (impact>570&&bike.speed>420) {
          bike.speed*=.78;
          showMessage("GROS ATTERRISSAGE !");
        }
      }
    }
  } else {
    bike.y=groundHeight(bike.x)-25;
    bike.angle*=Math.pow(.04,dt);
  }

  if (bike.onGround&&Math.abs(bike.angle)>1.5&&bike.speed>200) crash();

  if (bike.speed>100&&Math.random()<.35) {
    dust.push({x:bike.x-20,y:bike.y+20,life:.5,size:3+Math.random()*5});
  }
}

function crash() {
  if (bike.crashed||bike.invincible>0) return;
  bike.crashed=true;
  bike.crashTimer=1.8;
  bike.speed=0;
  bike.verticalSpeed=0;
  crashCount++;
  showMessage("CHUTE !");
}

function updateOpponents(dt) {
  if (!startGo) return;

  opponents.forEach((op, i) => {

    // ======================================
    // INTELLIGENCE ET COMPORTEMENT
    // ======================================

    op.reaction -= dt;

    if (op.reaction <= 0) {
      op.variation = (Math.random() - 0.5) * (1 - op.consistency);
      op.reaction = 0.8 + Math.random() * 1.4;
    }

    const playerGap = bike.x - op.distance;

    let targetSpeed = op.maxSpeed * (
      0.91 + op.variation + Math.sin(raceTime * 0.45 + i) * 0.025
    );

    // Les pilotes agressifs accélèrent davantage
    if (playerGap > 250) {
      targetSpeed *= 1 + op.aggression * 0.045;
    }

    // Ils défendent leur position lorsqu'ils sont devant
    if (playerGap < -180) {
      targetSpeed *= 0.97;
    }

    // Ils essaient de rester dans la course
    if (playerGap > 500) {
      targetSpeed *= 1.045;
    }

    // Limitation de vitesse
    targetSpeed = Math.min(targetSpeed, op.maxSpeed * 1.06);

    // ======================================
    // GESTION DES BOSSES ET DES SAUTS
    // ======================================

    if (op.jumpCooldown > 0) {
      op.jumpCooldown -= dt;
    }

    const launch = findLaunch(op.distance);

    if (
      op.onGround &&
      launch &&
      op.jumpCooldown <= 0
    ) {
      op.verticalSpeed = -Math.sqrt(
        Math.max(launch.power || 1, 0.5) * 900
      );

      op.onGround = false;
      op.airborne = 0;
      op.jumpCooldown = 0.65;

      // Les pilotes moins réguliers peuvent moins bien gérer les sauts
      if (Math.random() > op.consistency) {
        op.verticalSpeed *= 0.88;
      }
    }

    // ======================================
    // PHYSIQUE AÉRIENNE
    // ======================================

    if (!op.onGround) {
      op.airborne += dt;

      op.verticalSpeed += 900 * dt;
      op.y += op.verticalSpeed * dt;

      // Inclinaison de la moto en vol
      op.angle += (op.verticalSpeed < 0 ? -0.75 : 0.65) * dt;

      const ground = groundHeight(op.distance) - 25;

      if (op.y >= ground && op.verticalSpeed > 0) {
        op.y = ground;
        op.verticalSpeed = 0;
        op.onGround = true;
        op.airborne = 0;
      }
    }

    // ======================================
    // ACCÉLÉRATION ET FREINAGE
    // ======================================

    let acceleration = 1.25;

    if (!op.onGround) {
      acceleration = 0.65;
    }

    const difference = targetSpeed - op.speed;

    op.speed += difference * Math.min(1, dt * acceleration);

    op.speed = Math.max(0, op.speed);

    // ======================================
    // PROGRESSION SUR LE CIRCUIT
    // ======================================

    op.distance += op.speed * dt;

    // ======================================
    // INCLINAISON SUR LE TERRAIN
    // ======================================

    if (op.onGround) {
      const before = groundHeight(op.distance - 15);
      const after = groundHeight(op.distance + 15);

      const targetAngle = Math.atan2(after - before, 30);

      op.angle += (targetAngle - op.angle) * Math.min(1, dt * 5);

      op.y = groundHeight(op.distance) - 25;
    }
  });
}

// ======================================================
// CLASSEMENT ET RÉSULTATS
// ======================================================

function getStandings() {
  const all=[
    {name:"TOI",distance:bike.x,color:bike.color,brand:bike.brand,player:true},
    ...opponents
  ];
  return all.sort((a,b)=>b.distance-a.distance);
}

function updateHUD() {
  $("timer").textContent=formatTime(raceTime);
  $("speed").textContent=Math.round(bike.speed*.19);
  const standings=getStandings();
  $("position").textContent=`${standings.findIndex(p=>p.player)+1}/4`;
  $("lap").textContent="1/1";
}

function finishRace() {
  if (raceFinished) return;
  raceFinished=true;
  running=false;

  const standings=getStandings();
  const position=standings.findIndex(p=>p.player)+1;
  const points=[25,22,20,18][position-1]||0;

  saveData.races++;
  saveData.crashes+=crashCount;
  saveData.totalDistance+=currentTrack.length;
  if (position===1) saveData.wins++;
  if (position<=3) saveData.podiums++;
  if (saveData.bestTime===null||raceTime<saveData.bestTime) {
    saveData.bestTime=raceTime;
  }

  const reward=[500,300,200,100][position-1]||50;
  addMX(reward);
  addXP(position===1?120:position===2?90:60);

  if (careerMode) {
    saveData.careerRace++;
    saveData.careerPoints+=points;
  }
  if (championshipMode) {
    championshipPoints+=points;
    championshipRace++;
  }

  saveProgress();
  updateWallets();

  $("result-title").textContent=
    position===1?"VICTOIRE !":position===2?"BELLE COURSE !":"COURSE TERMINÉE";

  $("podium-content").innerHTML="";
  const podiumOrder=[standings[1],standings[0],standings[2]];
  const classes=["second","first","third"];

  podiumOrder.forEach((r,i)=>{
    const div=document.createElement("div");
    div.className="podium-place "+classes[i];
    div.innerHTML=`<strong>${i===0?"2e":i===1?"1er":"3e"}</strong>
      <span>${r.name}</span><small>${r.brand||bike.brand}</small>`;
    $("podium-content").appendChild(div);
  });

  $("result-content").innerHTML=`
    <div class="data-grid">
      <div class="data-card"><strong>${position}/4</strong><small>POSITION</small></div>
      <div class="data-card"><strong>${formatTime(raceTime)}</strong><small>TEMPS</small></div>
      <div class="data-card"><strong>${points}</strong><small>POINTS</small></div>
      <div class="data-card"><strong>+${reward} MX</strong><small>RÉCOMPENSE</small></div>
    </div>
    <p>${currentTrack.name}</p>
    <p>Chutes : ${crashCount} · Niveau : ${saveData.level}</p>
    <p>Portefeuille : ${saveData.mx} MX</p>
    ${careerMode?`<p>Carrière : ${saveData.careerRace}/10 courses</p>`:""}
    ${championshipMode?`<p>Points championnat : ${championshipPoints}</p>`:""}
  `;

  $("next-race").textContent=
    championshipMode&&championshipRace<10?"CIRCUIT SUIVANT":
    careerMode&&saveData.careerRace<10?"COURSE SUIVANTE":"REJOUER";

  $("next-race").onclick=nextRace;
  $("hud").classList.add("hidden");
  $("touch-controls").classList.add("hidden");
  $("start-gate").classList.add("hidden");
  showScreen("result-screen");
}

function nextRace() {
  if (championshipMode&&championshipRace<10) {
    selectedTrack=championshipRace;
    startRace();
  } else if (careerMode&&saveData.careerRace<10) {
    selectedTrack=saveData.careerRace;
    startRace();
  } else {
    startRace();
  }
}

// ======================================================
// DESSIN DU DÉCOR
// ======================================================

function drawBackground() {
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,currentTrack.sky);
  sky.addColorStop(1,"#d4e4e6");
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,W,H);

  ctx.fillStyle="rgba(255,255,255,.35)";
  for (let i=0;i<5;i++) {
    const x=((i*270-cameraX*.12)%(W+300)+W+300)%(W+300)-100;
    ctx.beginPath();
    ctx.arc(x,70+i%2*35,25,0,Math.PI*2);
    ctx.arc(x+25,65+i%2*35,32,0,Math.PI*2);
    ctx.arc(x+55,75+i%2*35,23,0,Math.PI*2);
    ctx.fill();
  }

  ctx.fillStyle="#526c53";
  ctx.beginPath();
  ctx.moveTo(0,groundY+5);
  for(let x=0;x<=W;x+=20) ctx.lineTo(x,groundY-60+Math.sin((x+cameraX*.2)*.004)*28);
  ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
}

function drawTerrain() {
  ctx.beginPath();
  ctx.moveTo(0,H);
  for(let x=0;x<=W+5;x+=5) ctx.lineTo(x,groundHeight(x+cameraX));
  ctx.lineTo(W,H);
  ctx.closePath();
  ctx.fillStyle=currentTrack.ground;
  ctx.fill();

  ctx.beginPath();
  for(let x=0;x<=W+5;x+=5) {
    const y=groundHeight(x+cameraX);
    if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.strokeStyle="#bca078";
  ctx.lineWidth=4;
  ctx.stroke();

  ctx.fillStyle="rgba(0,0,0,.15)";
  for(let i=0;i<30;i++) {
    const x=(i*97-cameraX*.9)%(W+50);
    ctx.fillRect(x,groundY+25+(i%5)*10,20,3);
  }
}

function drawFinishLine() {
  const x=currentTrack.length-cameraX;
  if(x < -50||x>W+50)return;
  const y=groundHeight(currentTrack.length);
  ctx.fillStyle="#111";
  ctx.fillRect(x,y-130,8,130);
  ctx.fillRect(x-35,y-130,80,10);
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
    ctx.fillStyle=(i+j)%2?"#fff":"#111";
    ctx.fillRect(x-32+j*18,y-125+i*12,18,12);
  }
}

function drawStartLine() {
  const x=120-cameraX;
  if(x < -30||x>W+30)return;
  ctx.strokeStyle="#fff";
  ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(x,groundY-30);
  ctx.lineTo(x,H);
  ctx.stroke();
}

function drawStands() {
  for(let i=0;i<4;i++) {
    const x=((i*370-cameraX*.55)%(W+400)+W+400)%(W+400)-100;
    ctx.fillStyle="#3a4141";
    ctx.fillRect(x,groundY-100,150,25);
    for(let j=0;j<8;j++) {
      ctx.fillStyle=["#e33","#eee","#167cff","#222"][j%4];
      ctx.fillRect(x+j*18,groundY-120-(j%2)*8,10,20);
    }
  }
}

// ======================================================
// DESSIN DES MOTOS ET PILOTES
// ======================================================

function drawBikeShape(c,x,y,scale,color,number,suit,helmet,angle,isOpponent=false,decoId="deco-free") {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(scale,scale);

  const deco=getDeco(decoId);
  const decoA=deco.a||"#b6ff00";
  const decoB=deco.b||"#171717";
  const riderColor=COLORS[isOpponent?"NOIR":suit]||"#171717";
  const bootColor=COLORS[isOpponent?"NOIR":bike.boots]||"#171717";
  const helmetColor=COLORS[isOpponent?"NOIR":helmet]||"#171717";

  // Ombre
  c.fillStyle="rgba(0,0,0,.24)";
  c.beginPath();
  c.ellipse(2,5,66,7,0,0,Math.PI*2);
  c.fill();

  // Roues avec pneus à crampons, jantes et rayons
  function drawWheel(wx) {
    c.save();
    c.translate(wx,-1);

    c.fillStyle="#101112";
    c.beginPath();
    c.arc(0,0,20,0,Math.PI*2);
    c.fill();

    c.strokeStyle="#292d2f";
    c.lineWidth=2.2;
    for(let i=0;i<24;i++) {
      const a=i*Math.PI*2/24;
      c.beginPath();
      c.moveTo(Math.cos(a)*18.5,Math.sin(a)*18.5);
      c.lineTo(Math.cos(a)*22,Math.sin(a)*22);
      c.stroke();
    }

    c.strokeStyle="#555d60";
    c.lineWidth=1.5;
    c.beginPath();
    c.arc(0,0,16.5,0,Math.PI*2);
    c.stroke();

    c.fillStyle="#b7c0c3";
    c.beginPath();
    c.arc(0,0,12.5,0,Math.PI*2);
    c.fill();

    c.strokeStyle="#697579";
    c.lineWidth=.9;
    for(let i=0;i<10;i++) {
      const a=i*Math.PI*2/10;
      c.beginPath();
      c.moveTo(0,0);
      c.lineTo(Math.cos(a)*11,Math.sin(a)*11);
      c.stroke();
    }

    c.fillStyle="#4b5559";
    c.beginPath();
    c.arc(0,0,4.2,0,Math.PI*2);
    c.fill();

    c.fillStyle="#dce1e2";
    c.beginPath();
    c.arc(0,0,2,0,Math.PI*2);
    c.fill();
    c.restore();
  }

  drawWheel(-39);
  drawWheel(42);

  // Bras oscillant
  c.strokeStyle="#aab3b6";
  c.lineWidth=5;
  c.lineCap="round";
  c.beginPath();
  c.moveTo(-39,-1);
  c.lineTo(-8,-27);
  c.lineTo(42,-1);
  c.stroke();

  // Chaîne et couronne
  c.strokeStyle="#b6bec1";
  c.lineWidth=2;
  c.beginPath();
  c.arc(-25,-8,8,0,Math.PI*2);
  c.stroke();

  c.strokeStyle="#d4d8d9";
  c.beginPath();
  c.moveTo(-25,-16);
  c.lineTo(8,-27);
  c.lineTo(14,-15);
  c.lineTo(-25,0);
  c.stroke();

  // Cadre
  c.strokeStyle="#d1d6d8";
  c.lineWidth=4;
  c.beginPath();
  c.moveTo(-39,-1);
  c.lineTo(-9,-34);
  c.lineTo(22,-29);
  c.lineTo(42,-1);
  c.moveTo(-9,-34);
  c.lineTo(4,-5);
  c.lineTo(42,-1);
  c.moveTo(4,-5);
  c.lineTo(-25,-8);
  c.stroke();

  // Amortisseur
  c.strokeStyle="#f1f1f1";
  c.lineWidth=4;
  c.beginPath();
  c.moveTo(-17,-31);
  c.lineTo(-7,-8);
  c.stroke();

  c.strokeStyle="#e5a52b";
  c.lineWidth=1.8;
  for(let i=0;i<5;i++) {
    c.beginPath();
    c.moveTo(-16+i*1.6,-29+i*3.2);
    c.lineTo(-11+i*1.6,-30+i*3.2);
    c.stroke();
  }

  // Moteur
  c.fillStyle="#5c666a";
  c.beginPath();
  c.moveTo(-8,-27);
  c.lineTo(18,-27);
  c.lineTo(23,-10);
  c.lineTo(12,-4);
  c.lineTo(-5,-8);
  c.closePath();
  c.fill();

  c.fillStyle="#343b3e";
  c.beginPath();
  c.ellipse(8,-15,10,9,-.15,0,Math.PI*2);
  c.fill();

  c.strokeStyle="#9aa3a6";
  c.lineWidth=1.3;
  for(let i=0;i<5;i++) {
    c.beginPath();
    c.moveTo(-2,-24+i*3.5);
    c.lineTo(10,-24+i*3.5);
    c.stroke();
  }

  // Échappement
  c.strokeStyle="#aeb7ba";
  c.lineWidth=4;
  c.beginPath();
  c.moveTo(-6,-27);
  c.quadraticCurveTo(-15,-39,-25,-35);
  c.stroke();

  c.fillStyle="#697378";
  c.beginPath();
  c.roundRect(-33,-39,19,6,2);
  c.fill();

  // Fourche
  c.strokeStyle="#d7dddf";
  c.lineWidth=5;
  c.beginPath();
  c.moveTo(23,-36);
  c.lineTo(42,-1);
  c.stroke();

  // Garde-boue arrière
  c.fillStyle=decoA;
  c.beginPath();
  c.moveTo(-43,-30);
  c.quadraticCurveTo(-24,-43,-5,-38);
  c.lineTo(-8,-33);
  c.quadraticCurveTo(-27,-36,-40,-24);
  c.closePath();
  c.fill();

  // Selle
  c.fillStyle="#17191a";
  c.beginPath();
  c.moveTo(-21,-47);
  c.lineTo(12,-47);
  c.lineTo(21,-40);
  c.lineTo(-17,-39);
  c.closePath();
  c.fill();

  // Réservoir
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(-12,-44);
  c.lineTo(9,-49);
  c.lineTo(29,-43);
  c.lineTo(24,-29);
  c.lineTo(7,-27);
  c.lineTo(-13,-34);
  c.closePath();
  c.fill();

  // Kit déco
  c.fillStyle=decoA;
  c.beginPath();
  c.moveTo(-8,-43);
  c.lineTo(9,-47);
  c.lineTo(26,-42);
  c.lineTo(18,-36);
  c.lineTo(1,-36);
  c.closePath();
  c.fill();

  c.fillStyle=decoB;
  c.beginPath();
  c.moveTo(10,-46);
  c.lineTo(27,-42);
  c.lineTo(23,-34);
  c.lineTo(12,-36);
  c.closePath();
  c.fill();

  // Carénage latéral
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(-14,-36);
  c.lineTo(10,-34);
  c.lineTo(25,-25);
  c.lineTo(13,-17);
  c.lineTo(-13,-21);
  c.lineTo(-25,-29);
  c.closePath();
  c.fill();

  c.fillStyle=decoA;
  c.beginPath();
  c.moveTo(-17,-33);
  c.lineTo(4,-32);
  c.lineTo(18,-25);
  c.lineTo(3,-25);
  c.lineTo(-13,-27);
  c.closePath();
  c.fill();

  c.fillStyle=decoB;
  c.beginPath();
  c.moveTo(3,-32);
  c.lineTo(20,-25);
  c.lineTo(12,-19);
  c.lineTo(-1,-24);
  c.closePath();
  c.fill();

  // Plaque numéro
  c.fillStyle="#f2f2f2";
  c.beginPath();
  c.moveTo(-34,-37);
  c.lineTo(-17,-43);
  c.lineTo(-14,-25);
  c.lineTo(-31,-22);
  c.closePath();
  c.fill();

  c.fillStyle="#151515";
  c.font="bold 9px Arial";
  c.textAlign="center";
  c.textBaseline="middle";
  c.fillText(String(number),-24,-32);

  // Garde-boue avant
  c.fillStyle=decoA;
  c.beginPath();
  c.moveTo(26,-39);
  c.quadraticCurveTo(43,-48,55,-39);
  c.lineTo(52,-34);
  c.quadraticCurveTo(41,-40,29,-33);
  c.closePath();
  c.fill();

  // Guidon
  c.strokeStyle="#25292b";
  c.lineWidth=3;
  c.beginPath();
  c.moveTo(21,-48);
  c.lineTo(35,-55);
  c.lineTo(43,-53);
  c.stroke();

  // Repose-pied
  c.fillStyle="#b5bdc0";
  c.fillRect(-2,-8,10,3);

    // ==========================================
  // PILOTE AMÉLIORÉ - MX RACING
  // ==========================================

  const riderTime = typeof raceAnimation !== "undefined" ? raceAnimation : 0;
  const airborne = !isOpponent && bike && bike.onGround === false;

  const riderBob = airborne
    ? -4
    : Math.sin(riderTime * 10) * 1.2;

  const riderLean = airborne
    ? -0.10
    : Math.sin(riderTime * 5) * 0.025;

  c.save();
  c.translate(0, riderBob);
  c.rotate(riderLean);

  // Jambes
  c.strokeStyle = bootColor;
  c.lineWidth = 8;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-8, -42);
  c.lineTo(-19, -23);
  c.lineTo(-12, -13);
  c.moveTo(5, -42);
  c.lineTo(18, -23);
  c.lineTo(27, -15);
  c.stroke();

  // Détails des bottes
  c.strokeStyle = "#222";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-22, -21);
  c.lineTo(-15, -18);
  c.moveTo(17, -22);
  c.lineTo(23, -19);
  c.stroke();

  // Corps et combinaison
  c.fillStyle = riderColor;
  c.beginPath();
  c.moveTo(-13, -69);
  c.lineTo(5, -73);
  c.lineTo(21, -58);
  c.lineTo(15, -42);
  c.lineTo(-7, -40);
  c.lineTo(-20, -55);
  c.closePath();
  c.fill();

  // Protection thoracique
  c.fillStyle = "#292929";
  c.beginPath();
  c.moveTo(-9, -66);
  c.lineTo(5, -68);
  c.lineTo(15, -56);
  c.lineTo(9, -45);
  c.lineTo(-6, -47);
  c.closePath();
  c.fill();

  // Détails de la protection
  c.strokeStyle = "#777";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(-5, -64);
  c.lineTo(7, -63);
  c.moveTo(-7, -55);
  c.lineTo(10, -54);
  c.stroke();

  // Bras
  c.strokeStyle = riderColor;
  c.lineWidth = 8;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(2, -64);
  c.lineTo(22, -54);
  c.lineTo(37, -55);
  c.stroke();

  // Gants
  c.fillStyle = decoB;
  c.beginPath();
  c.arc(38, -55, 5, 0, Math.PI * 2);
  c.fill();

  // Casque
  c.fillStyle = helmetColor;
  c.beginPath();
  c.ellipse(-10, -79, 14, 15, -0.12, 0, Math.PI * 2);
  c.fill();

  // Contour du casque
  c.strokeStyle = "#111";
  c.lineWidth = 2;
  c.stroke();

  // Détails du casque
  c.fillStyle = decoA;
  c.beginPath();
  c.moveTo(-20, -84);
  c.lineTo(-8, -94);
  c.lineTo(1, -88);
  c.lineTo(-7, -85);
  c.closePath();
  c.fill();

  // Lunettes
  c.fillStyle = isOpponent
    ? "#222"
    : (COLORS[bike.goggles] || "#222");

  c.beginPath();
  c.moveTo(-4, -82);
  c.lineTo(6, -79);
  c.lineTo(4, -73);
  c.lineTo(-7, -76);
  c.closePath();
  c.fill();

  // Protection cervicale
  if (!isOpponent && bike.leatt) {
    c.strokeStyle = "#e8e8e8";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(-3, -65, 8, 0.1, Math.PI - 0.1);
    c.stroke();
  }

  c.restore();

  // Fin du dessin du pilote
  c.restore();
}

function drawOpponents() {
  opponents.forEach(op => {

    const x = op.distance - cameraX;

    if (x < -100 || x > W + 100) return;

    drawBikeShape(
      ctx,
      x,
      op.y,
      0.85,
      op.color,
      Math.floor(op.distance) % 99 + 1,
      "NOIR",
      "NOIR",
      op.angle,
      true,
      "deco-free"
    );
  });
}

function drawPlayer() {
  const x = bike.x - cameraX;

  // Inclinaison du pilote dans les virages
  let riderAngle = bike.angle;

  // Animation en fonction du terrain
  if (bike.onGround === false) {
    riderAngle += Math.sin(raceAnimation * 8) * 0.06;
  } else {
    riderAngle += Math.sin(raceAnimation * 10) * 0.025;
  }

  drawBikeShape(
    ctx,
    x,
    bike.y,
    1,
    bike.color,
    bike.number,
    bike.suit,
    bike.helmet,
    riderAngle,
    false,
    bike.deco
  );
}

function drawDust(dt) {
  dust.forEach(p=>{
    p.x-=bike.speed*dt*.3;
    p.life-=dt;
    ctx.globalAlpha=Math.max(0,p.life*2);
    ctx.fillStyle="#c8b49a";
    ctx.beginPath();
    ctx.arc(p.x-cameraX,p.y,p.size,0,Math.PI*2);
    ctx.fill();
  });
  ctx.globalAlpha=1;
  dust=dust.filter(p=>p.life>0);
}

function drawTrackName() {
  ctx.fillStyle="rgba(0,0,0,.45)";
  ctx.fillRect(W/2-145,12,290,32);
  ctx.fillStyle="#fff";
  ctx.font="bold 14px Arial";
  ctx.textAlign="center";
  ctx.fillText(currentTrack.name,W/2,33);
}

function drawWorld(dt) {
  drawBackground();
  drawStands();
  drawTerrain();
  drawStartLine();
  drawFinishLine();
  drawOpponents();
  drawDust(dt);
  drawPlayer();
  drawTrackName();
}

// ======================================================
// BOUCLE DE JEU
// ======================================================

function update(dt) {
  if (messageTimer>0) {
    messageTimer-=dt;
    if(messageTimer<=0)$("race-message").textContent="";
  }

  if (!startGo) {
    updateStartGate(dt);
  } else if (!raceFinished) {
    raceTime+=dt;
    updateBike(dt);
    updateOpponents(dt);
    updateHUD();
    if (bike.x>=currentTrack.length) finishRace();
  }
}

function loop(now) {
  if (!running)return;
  const dt=Math.min(.033,(now-lastTime)/1000||.016);
  lastTime=now;
  raceAnimation+=dt;
  update(dt);
  drawWorld(dt);
  if(running)requestAnimationFrame(loop);
}

// ======================================================
// COMMANDES CLAVIER
// ======================================================

function setKey(e,down) {
  const key=e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright"," ","z","q","s","d"].includes(key))e.preventDefault();

  if(key==="arrowup"||key==="z")input.gas=down;
  if(key==="arrowdown"||key==="s")input.brake=down;
  if(key==="arrowleft"||key==="q")input.left=down;
  if(key==="arrowright"||key==="d")input.right=down;
  if(key===" ")input.jump=down;
}
window.addEventListener("keydown",e=>setKey(e,true));
window.addEventListener("keyup",e=>setKey(e,false));
window.addEventListener("blur",()=>Object.keys(input).forEach(k=>input[k]=false));

// ======================================================
// COMMANDES TACTILES
// ======================================================

function bindHold(id,key) {
  const el=$(id);
  if(!el)return;
  const on=e=>{e.preventDefault();input[key]=true;};
  const off=e=>{e.preventDefault();input[key]=false;};
  el.addEventListener("pointerdown",on);
  el.addEventListener("pointerup",off);
  el.addEventListener("pointercancel",off);
  el.addEventListener("pointerleave",off);
}

bindHold("accelerate","gas");
bindHold("brake","brake");
bindHold("lean-left","left");
bindHold("lean-right","right");
bindHold("jump","jump");

// ======================================================
// MENU ANIMÉ
// ======================================================

function menuAnimation(now) {
  if(running)return;
  const dt=Math.min(.04,(now-lastTime)/1000||.016);
  lastTime=now;

  ctx.clearRect(0,0,W,H);
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#182d39");
  sky.addColorStop(1,"#4c6a4c");
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,W,H);

  ctx.fillStyle="#293c2d";
  ctx.beginPath();
  ctx.moveTo(0,H*.72);
  for(let x=0;x<=W;x+=15)ctx.lineTo(x,H*.65+Math.sin(x*.008+now*.0002)*35);
  ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();

  ctx.strokeStyle="#b6ff00";
  ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(0,H*.75);
  for(let x=0;x<=W;x+=10)ctx.lineTo(x,H*.75+Math.sin(x*.01+now*.0004)*8);
  ctx.stroke();

  drawBikeShape(ctx,W*.5,H*.68,1.4,bike.color,bike.number,bike.suit,bike.helmet,Math.sin(now*.001)*.04,false,bike.deco);
  requestAnimationFrame(menuAnimation);
}

// ======================================================
// ORIENTATION ET APPLICATION
// ======================================================

async function lockLandscape() {
  try {
    if(screen.orientation&&screen.orientation.lock) {
      await screen.orientation.lock("landscape");
    }
  } catch(e) {
    // Certains navigateurs refusent le verrouillage automatique.
  }
}

document.addEventListener("click",lockLandscape,{once:true});
window.addEventListener("orientationchange",resize);

// ======================================================
// APPLICATION ET CACHE
// ======================================================

if ("serviceWorker" in navigator) {
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./service-worker.js")
      .catch(err=>console.log("Service worker:",err));
  });
}

// ======================================================
// INITIALISATION
// ======================================================

function loadGarageFromSave() {
  const ownedBike=shopItems.find(item=>
    item.category==="bikes"&&owns(item.id)
  ) || shopItems[0];

  bike.brand=ownedBike.brand;
  bike.model=ownedBike.model;
  bike.deco=owns(saveData.selectedDeco)?saveData.selectedDeco:"deco-free";

  $("bike-brand").value=bike.brand;
  $("bike-model").value=bike.model;
  $("deco-kit").value=bike.deco;
  $("bike-color").value=bike.color;
  $("bike-number").value=bike.number;
  $("helmet").value=bike.helmet;
  $("goggles").value=bike.goggles;
  $("gloves").value=bike.gloves;
  $("suit").value=bike.suit;
  $("boots").value=bike.boots;
  $("leatt-brace").checked=bike.leatt;
}

buildTrackSelector();
loadGarageFromSave();
populateDecoSelect();
updateGarageSummary();
updateCareerScreen();
updateStatsScreen();
updateChampionshipScreen();
updateWallets();
renderShop("bikes");
showScreen("main-menu");
requestAnimationFrame(menuAnimation);
