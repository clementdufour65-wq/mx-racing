"use strict";

// ==========================================
// MX RACING 6.0 - 10 CIRCUITS ET NOUVELLE PHYSIQUE
// ==========================================

const $ = id => document.getElementById(id);
const canvas = $("game");
const ctx = canvas.getContext("2d");
const preview = $("garage-preview");
const pctx = preview.getContext("2d");

const menu = $("main-menu");
const garageScreen = $("garage-screen");
const championshipScreen = $("championship-screen");
const resultScreen = $("result-screen");
const hud = $("hud");
const controls = $("controls");

let W = 0;
let H = 0;
let groundY = 0;
let cameraX = 0;
let lastTime = 0;
let running = false;
let countdown = 0;
let raceFinished = false;
let raceTime = 0;
let crashCount = 0;
let championshipMode = false;
let championshipRace = 0;
let championshipPoints = [0, 0, 0, 0];

let soundContext = null;
let engineOscillator = null;
let engineGain = null;

const colors = {
    NOIR: "#171717",
    BLANC: "#eeeeee",
    ROUGE: "#e52424",
    BLEU: "#0875df",
    VERT: "#b6ff00",
    ORANGE: "#ff7100"
};

const bikeBrands = {
    HONDA: {
        name: "HONDA CRF",
        color: "#e52424",
        secondary: "#ffffff",
        dark: "#171717"
    },
    YAMAHA: {
        name: "YAMAHA YZ",
        color: "#0875df",
        secondary: "#ffffff",
        dark: "#171717"
    },
    KTM: {
        name: "KTM SX-F",
        color: "#ff7100",
        secondary: "#171717",
        dark: "#171717"
    },
    KAWASAKI: {
        name: "KAWASAKI KX",
        color: "#65c900",
        secondary: "#171717",
        dark: "#171717"
    },
    GASGAS: {
        name: "GASGAS MC",
        color: "#e52b36",
        secondary: "#ffffff",
        dark: "#171717"
    }
};

// ==========================================
// JOUEUR
// ==========================================

const bike = {
    x: 120,
    y: 0,
    speed: 0,
    verticalSpeed: 0,
    angle: 0,
    angularSpeed: 0,
    onGround: true,
    crashed: false,
    crashTimer: 0,
    invincible: 0,

    brand: "YAMAHA",
    color: "#0875df",
    number: "02",
    model: 450,

    helmet: "NOIR",
    goggles: "NOIR",
    gloves: "NOIR",
    suit: "NOIR",
    boots: "NOIR",
    leatt: true,

    maxSpeed: 760,
    acceleration: 430,
    brakePower: 700
};

const input = {
    gas: false,
    brake: false,
    left: false,
    right: false,
    jump: false
};

// ==========================================
// LES 10 CIRCUITS
// ==========================================

const tracks = [
    {
        name: "ROOKIE TRACK",
        difficulty: "DÉBUTANT",
        description: "Un circuit idéal pour débuter avec de petites bosses.",
        sky: "#83c9ed",
        ground: "#9b6b3e",
        length: 4200,
        obstacles: [
            [520, "TABLE", 38, 150],
            [950, "DOUBLE", 42, 170],
            [1450, "WHOOPS", 25, 210],
            [2050, "TABLE", 45, 170],
            [2700, "RAMP", 55, 150],
            [3450, "DOUBLE", 48, 190]
        ]
    },
    {
        name: "DOUBLE TROUBLE",
        difficulty: "FACILE",
        description: "Des doubles rapprochés pour travailler les sauts.",
        sky: "#e9bd7d",
        ground: "#95613c",
        length: 4500,
        obstacles: [
            [500, "DOUBLE", 55, 190],
            [1050, "DOUBLE", 62, 200],
            [1650, "TABLE", 60, 190],
            [2200, "DOUBLE", 58, 210],
            [2850, "WHOOPS", 32, 240],
            [3550, "DOUBLE", 65, 200],
            [4100, "RAMP", 70, 180]
        ]
    },
    {
        name: "TABLETOP PARK",
        difficulty: "FACILE",
        description: "Des tables longues et des réceptions larges.",
        sky: "#9bcbe5",
        ground: "#a77a4b",
        length: 4700,
        obstacles: [
            [550, "TABLE", 65, 230],
            [1200, "TABLE", 72, 250],
            [1900, "RAMP", 75, 190],
            [2550, "TABLE", 70, 240],
            [3300, "DOUBLE", 65, 220],
            [4050, "TABLE", 78, 260]
        ]
    },
    {
        name: "WHOOPS ARENA",
        difficulty: "INTERMÉDIAIRE",
        description: "Des séries de whoops qui demandent du contrôle.",
        sky: "#d7b17c",
        ground: "#805536",
        length: 4800,
        obstacles: [
            [500, "WHOOPS", 38, 300],
            [1150, "TABLE", 60, 180],
            [1750, "WHOOPS", 42, 340],
            [2450, "DOUBLE", 70, 200],
            [3100, "WHOOPS", 45, 360],
            [3900, "RAMP", 85, 200],
            [4450, "WHOOPS", 35, 250]
        ]
    },
    {
        name: "TRIPLE CHALLENGE",
        difficulty: "INTERMÉDIAIRE",
        description: "Des triples exigeants avec de grandes réceptions.",
        sky: "#86b7d1",
        ground: "#8d6040",
        length: 5000,
        obstacles: [
            [550, "TRIPLE", 65, 300],
            [1250, "TABLE", 70, 210],
            [1950, "TRIPLE", 78, 320],
            [2750, "DOUBLE", 75, 230],
            [3500, "TRIPLE", 82, 330],
            [4400, "RAMP", 90, 220]
        ]
    },
    {
        name: "MOUNTAIN MX",
        difficulty: "INTERMÉDIAIRE",
        description: "Un tracé vallonné avec des rampes et des descentes.",
        sky: "#8db7d0",
        ground: "#70513b",
        length: 5200,
        obstacles: [
            [500, "RAMP", 90, 220],
            [1150, "TABLE", 70, 220],
            [1850, "DOUBLE", 80, 240],
            [2600, "RAMP", 105, 240],
            [3400, "WHOOPS", 38, 300],
            [4200, "TABLE", 85, 250],
            [4800, "RAMP", 100, 220]
        ]
    },
    {
        name: "RHYTHM FACTORY",
        difficulty: "DIFFICILE",
        description: "Un enchaînement rapide de bosses et de doubles.",
        sky: "#d6a46e",
        ground: "#795033",
        length: 5300,
        obstacles: [
            [500, "WHOOPS", 45, 260],
            [1100, "DOUBLE", 78, 220],
            [1700, "WHOOPS", 48, 300],
            [2350, "TRIPLE", 82, 330],
            [3150, "DOUBLE", 85, 230],
            [3850, "WHOOPS", 48, 320],
            [4650, "TRIPLE", 90, 340]
        ]
    },
    {
        name: "SKY JUMP",
        difficulty: "DIFFICILE",
        description: "De grandes rampes pour prendre beaucoup de hauteur.",
        sky: "#72b5e5",
        ground: "#8b6042",
        length: 5500,
        obstacles: [
            [600, "RAMP", 110, 250],
            [1350, "TABLE", 90, 260],
            [2150, "RAMP", 125, 270],
            [3000, "DOUBLE", 95, 250],
            [3800, "RAMP", 135, 280],
            [4750, "TABLE", 105, 280]
        ]
    },
    {
        name: "PRO CIRCUIT",
        difficulty: "EXPERT",
        description: "Un tracé technique avec des obstacles variés.",
        sky: "#a4b7c5",
        ground: "#69482f",
        length: 5700,
        obstacles: [
            [450, "DOUBLE", 80, 220],
            [1050, "WHOOPS", 48, 320],
            [1750, "TRIPLE", 95, 340],
            [2550, "TABLE", 90, 260],
            [3350, "RAMP", 125, 260],
            [4200, "WHOOPS", 52, 340],
            [5050, "TRIPLE", 105, 360]
        ]
    },
    {
        name: "MX WORLD CHAMPIONSHIP",
        difficulty: "LÉGENDE",
        description: "Le circuit ultime : sauts, triples et longues séries de whoops.",
        sky: "#829eb8",
        ground: "#65432e",
        length: 6200,
        obstacles: [
            [500, "TABLE", 85, 260],
            [1150, "TRIPLE", 105, 360],
            [1950, "WHOOPS", 55, 380],
            [2800, "RAMP", 145, 300],
            [3700, "DOUBLE", 110, 280],
            [4550, "TRIPLE", 120, 380],
            [5350, "WHOOPS", 58, 400],
            [5850, "RAMP", 140, 280]
        ]
    }
];

let currentTrack = 0;
let opponents = [];
let obstacles = [];

// ==========================================
// REDIMENSIONNEMENT
// ==========================================

function resize() {
    W = window.innerWidth;
    H = window.innerHeight;

    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    groundY = H * 0.72;
}

window.addEventListener("resize", resize);
resize();

// ==========================================
// GARAGE
// ==========================================

function readGarageChoices() {
    bike.brand = $("bike-brand").value;
    bike.model = Number($("bike-model").value);
    bike.color = $("bike-color").value;
    bike.number = $("bike-number").value;

    bike.helmet = $("helmet").value;
    bike.goggles = $("goggles").value;
    bike.gloves = $("gloves").value;
    bike.suit = $("suit").value;
    bike.boots = $("boots").value;
    bike.leatt = $("leatt-brace").checked;

    if (bike.model === 125) {
        bike.maxSpeed = 640;
        bike.acceleration = 390;
    } else if (bike.model === 250) {
        bike.maxSpeed = 710;
        bike.acceleration = 420;
    } else {
        bike.maxSpeed = 760;
        bike.acceleration = 430;
    }
}

function updateGarageSummary() {
    readGarageChoices();

    $("garage-summary").textContent =
        `${bikeBrands[bike.brand].name} · ${bike.model} CROSS · N°${bike.number}`;

    drawGaragePreview();
}

function drawGaragePreview() {
    const w = preview.width;
    const h = preview.height;

    pctx.clearRect(0, 0, w, h);

    const sky = pctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#83b8d1");
    sky.addColorStop(0.65, "#d0d9d2");
    sky.addColorStop(0.66, "#9b7049");
    sky.addColorStop(1, "#533a29");

    pctx.fillStyle = sky;
    pctx.fillRect(0, 0, w, h);

    pctx.fillStyle = "#75877b";
    pctx.beginPath();
    pctx.moveTo(0, 230);
    pctx.lineTo(120, 150);
    pctx.lineTo(230, 220);
    pctx.lineTo(370, 140);
    pctx.lineTo(520, 220);
    pctx.lineTo(650, 170);
    pctx.lineTo(650, 280);
    pctx.lineTo(0, 280);
    pctx.fill();

    pctx.fillStyle = "#b6ff00";
    pctx.font = "bold 18px Arial";
    pctx.fillText("MX RACING GARAGE", 18, 30);

    pctx.fillStyle = "#0005";
    pctx.beginPath();
    pctx.ellipse(325, 280, 190, 15, 0, 0, Math.PI * 2);
    pctx.fill();

    drawPreviewBike(325, 255);

    pctx.fillStyle = "#111";
    pctx.font = "bold 15px Arial";
    pctx.fillText(`${bike.model} CC`, 20, 330);
    pctx.fillText(`N° ${bike.number}`, 540, 330);
}

function drawPreviewBike(cx, cy) {
    const c = bike.color;

    function wheel(x, y) {
        pctx.fillStyle = "#111";
        pctx.beginPath();
        pctx.arc(x, y, 35, 0, Math.PI * 2);
        pctx.fill();

        pctx.strokeStyle = "#aaa";
        pctx.lineWidth = 3;
        pctx.beginPath();
        pctx.arc(x, y, 26, 0, Math.PI * 2);
        pctx.stroke();

        pctx.strokeStyle = "#ddd";
        pctx.lineWidth = 1;

        for (let i = 0; i < 12; i++) {
            const a = i * Math.PI / 6;
            pctx.beginPath();
            pctx.moveTo(x, y);
            pctx.lineTo(x + Math.cos(a) * 25, y + Math.sin(a) * 25);
            pctx.stroke();
        }

        pctx.fillStyle = "#777";
        pctx.beginPath();
        pctx.arc(x, y, 6, 0, Math.PI * 2);
        pctx.fill();
    }

    wheel(cx - 115, cy);
    wheel(cx + 115, cy);

    pctx.strokeStyle = "#aaa";
    pctx.lineWidth = 9;
    pctx.beginPath();
    pctx.moveTo(cx - 115, cy);
    pctx.lineTo(cx - 35, cy - 48);
    pctx.lineTo(cx + 45, cy - 48);
    pctx.lineTo(cx + 115, cy);
    pctx.stroke();

    pctx.fillStyle = "#555";
    pctx.fillRect(cx - 25, cy - 52, 65, 53);

    pctx.strokeStyle = "#999";
    pctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
        pctx.beginPath();
        pctx.moveTo(cx - 18, cy - 43 + i * 8);
        pctx.lineTo(cx + 32, cy - 43 + i * 8);
        pctx.stroke();
    }

    pctx.strokeStyle = "#bbb";
    pctx.lineWidth = 10;
    pctx.beginPath();
    pctx.moveTo(cx - 25, cy - 48);
    pctx.quadraticCurveTo(cx - 70, cy - 95, cx - 100, cy - 75);
    pctx.stroke();

    pctx.strokeStyle = "#ddd";
    pctx.lineWidth = 10;
    pctx.beginPath();
    pctx.moveTo(cx + 45, cy - 95);
    pctx.lineTo(cx + 115, cy);
    pctx.stroke();

    pctx.strokeStyle = c;
    pctx.lineWidth = 7;
    pctx.beginPath();
    pctx.moveTo(cx + 48, cy - 88);
    pctx.lineTo(cx + 105, cy - 5);
    pctx.stroke();

    pctx.fillStyle = c;
    pctx.beginPath();
    pctx.moveTo(cx - 70, cy - 80);
    pctx.lineTo(cx - 42, cy - 118);
    pctx.lineTo(cx + 35, cy - 112);
    pctx.lineTo(cx + 68, cy - 72);
    pctx.lineTo(cx + 35, cy - 47);
    pctx.lineTo(cx - 50, cy - 50);
    pctx.closePath();
    pctx.fill();

    pctx.fillStyle = bikeBrands[bike.brand].secondary;
    pctx.beginPath();
    pctx.moveTo(cx - 50, cy - 91);
    pctx.lineTo(cx + 20, cy - 103);
    pctx.lineTo(cx + 48, cy - 76);
    pctx.lineTo(cx - 30, cy - 72);
    pctx.fill();

    pctx.fillStyle = c;
    pctx.beginPath();
    pctx.moveTo(cx - 135, cy - 22);
    pctx.lineTo(cx - 105, cy - 80);
    pctx.lineTo(cx - 60, cy - 90);
    pctx.lineTo(cx - 85, cy - 52);
    pctx.closePath();
    pctx.fill();

    pctx.beginPath();
    pctx.moveTo(cx + 90, cy - 60);
    pctx.lineTo(cx + 155, cy - 37);
    pctx.lineTo(cx + 145, cy - 28);
    pctx.lineTo(cx + 105, cy - 38);
    pctx.closePath();
    pctx.fill();

    pctx.fillStyle = "#171717";
    pctx.beginPath();
    pctx.moveTo(cx - 65, cy - 112);
    pctx.lineTo(cx - 30, cy - 130);
    pctx.lineTo(cx + 35, cy - 115);
    pctx.lineTo(cx + 45, cy - 104);
    pctx.lineTo(cx - 45, cy - 100);
    pctx.fill();

    pctx.strokeStyle = colors[bike.suit];
    pctx.lineWidth = 17;
    pctx.lineCap = "round";
    pctx.beginPath();
    pctx.moveTo(cx - 5, cy - 120);
    pctx.lineTo(cx - 20, cy - 65);
    pctx.stroke();

    pctx.fillStyle = colors[bike.boots];
    pctx.fillRect(cx - 30, cy - 68, 28, 17);

    pctx.strokeStyle = colors[bike.suit];
    pctx.lineWidth = 25;
    pctx.beginPath();
    pctx.moveTo(cx - 5, cy - 125);
    pctx.lineTo(cx + 35, cy - 180);
    pctx.stroke();

    pctx.strokeStyle = colors[bike.suit];
    pctx.lineWidth = 13;
    pctx.beginPath();
    pctx.moveTo(cx + 28, cy - 165);
    pctx.lineTo(cx + 80, cy - 140);
    pctx.stroke();

    pctx.fillStyle = colors[bike.gloves];
    pctx.beginPath();
    pctx.arc(cx + 82, cy - 140, 10, 0, Math.PI * 2);
    pctx.fill();

    if (bike.leatt) {
        pctx.strokeStyle = "#111";
        pctx.lineWidth = 9;
        pctx.beginPath();
        pctx.arc(cx + 15, cy - 176, 17, 0.1, Math.PI * 1.8);
        pctx.stroke();
    }

    pctx.fillStyle = colors[bike.helmet];
    pctx.beginPath();
    pctx.arc(cx + 42, cy - 202, 25, 0, Math.PI * 2);
    pctx.fill();

    pctx.fillStyle = colors[bike.helmet];
    pctx.beginPath();
    pctx.moveTo(cx + 48, cy - 200);
    pctx.lineTo(cx + 77, cy - 188);
    pctx.lineTo(cx + 65, cy - 177);
    pctx.lineTo(cx + 43, cy - 183);
    pctx.fill();

    pctx.fillStyle = colors[bike.goggles];
    pctx.fillRect(cx + 55, cy - 208, 25, 9);

    pctx.strokeStyle = "#222";
    pctx.lineWidth = 5;
    pctx.beginPath();
    pctx.moveTo(cx + 48, cy - 143);
    pctx.lineTo(cx + 83, cy - 155);
    pctx.stroke();

    pctx.fillStyle = bikeBrands[bike.brand].dark;
    pctx.font = "bold 19px Arial";
    pctx.fillText(bike.number, cx - 32, cy - 70);
}

[
    "bike-brand", "bike-model", "bike-color", "bike-number",
    "helmet", "goggles", "gloves", "suit", "boots", "leatt-brace"
].forEach(id => {
    $(id).addEventListener("input", updateGarageSummary);
    $(id).addEventListener("change", updateGarageSummary);
});

$("save-garage").addEventListener("click", () => {
    readGarageChoices();
    showMenu();
});

// ==========================================
// SÉLECTION DES CIRCUITS
// ==========================================

function buildTrackSelector() {
    const select = $("track-select");
    select.innerHTML = "";

    tracks.forEach((track, index) => {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = `${String(index + 1).padStart(2, "0")} - ${track.name} (${track.difficulty})`;
        select.appendChild(option);
    });

    select.value = String(currentTrack);
    updateTrackDescription();
}

function updateTrackDescription() {
    currentTrack = Number($("track-select").value);
    const track = tracks[currentTrack];

    $("track-description").textContent =
        `${track.difficulty} · ${track.description}`;
}

$("track-select").addEventListener("change", updateTrackDescription);

// ==========================================
// MENUS
// ==========================================

function showScreen(screen) {
    [menu, garageScreen, championshipScreen, resultScreen]
        .forEach(element => element.classList.add("hidden"));

    screen.classList.remove("hidden");
    hud.style.display = "none";
    controls.style.display = "none";
    $("race-message").textContent = "";
}

function showMenu() {
    running = false;
    stopEngineSound();
    showScreen(menu);
    buildTrackSelector();
}

$("play-button").addEventListener("click", () => {
    championshipMode = false;
    currentTrack = Number($("track-select").value);
    startRace();
});

$("garage-button").addEventListener("click", () => {
    updateGarageSummary();
    showScreen(garageScreen);
});

$("championship-button").addEventListener("click", () => {
    championshipMode = true;
    championshipRace = 0;
    championshipPoints = [0, 0, 0, 0];
    updateChampionshipInfo();
    showScreen(championshipScreen);
});

document.querySelectorAll(".back-button").forEach(button => {
    button.addEventListener("click", showMenu);
});

$("start-championship").addEventListener("click", () => {
    championshipMode = true;
    championshipRace = 0;
    championshipPoints = [0, 0, 0, 0];
    currentTrack = 0;
    startRace();
});

$("menu-button").addEventListener("click", showMenu);

$("next-race").addEventListener("click", () => {
    if (championshipMode && championshipRace < tracks.length - 1) {
        championshipRace++;
        currentTrack = championshipRace;
        startRace();
    } else if (!championshipMode) {
        startRace();
    } else {
        showMenu();
    }
});

function updateChampionshipInfo() {
    $("championship-info").innerHTML = tracks.map((track, index) =>
        `<div>${String(index + 1).padStart(2, "0")}. ${track.name} — ${track.difficulty}</div>`
    ).join("");
}

// ==========================================
// SON
// ==========================================

function startEngineSound() {
    try {
        if (!soundContext) {
            soundContext = new (window.AudioContext || window.webkitAudioContext)();
            engineOscillator = soundContext.createOscillator();
            engineGain = soundContext.createGain();

            engineOscillator.type = "sawtooth";
            engineOscillator.frequency.value = 65;
            engineGain.gain.value = 0.025;

            engineOscillator.connect(engineGain);
            engineGain.connect(soundContext.destination);
            engineOscillator.start();
        }

        if (soundContext.state === "suspended") {
            soundContext.resume();
        }
    } catch (error) {
        console.log("Son non disponible");
    }
}

function updateEngineSound() {
    if (!engineOscillator || !soundContext) return;

    engineOscillator.frequency.setTargetAtTime(
        55 + bike.speed * 0.18,
        soundContext.currentTime,
        0.08
    );

    const volume = running && !bike.crashed
        ? 0.018 + bike.speed / 30000
        : 0;

    engineGain.gain.setTargetAtTime(
        volume,
        soundContext.currentTime,
        0.1
    );
}

function stopEngineSound() {
    if (engineGain && soundContext) {
        engineGain.gain.setTargetAtTime(
            0,
            soundContext.currentTime,
            0.1
        );
    }
}

function playCrashSound() {
    if (!soundContext) return;

    try {
        const oscillator = soundContext.createOscillator();
        const gain = soundContext.createGain();

        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(110, soundContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
            35,
            soundContext.currentTime + 0.25
        );

        gain.gain.setValueAtTime(0.12, soundContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            soundContext.currentTime + 0.3
        );

        oscillator.connect(gain);
        gain.connect(soundContext.destination);
        oscillator.start();
        oscillator.stop(soundContext.currentTime + 0.3);
    } catch (error) {}
}

// ==========================================
// TERRAIN : FORMES DES OBSTACLES
// ==========================================

function prepareTrack() {
    obstacles = tracks[currentTrack].obstacles.map(item => ({
        x: item[0],
        type: item[1],
        height: item[2],
        width: item[3]
    }));
}

// Interpolation douce entre deux valeurs.
function smoothStep(a, b, value) {
    const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
}

function obstacleShape(obstacle, x) {
    const left = obstacle.x - obstacle.width / 2;
    const right = obstacle.x + obstacle.width / 2;

    if (x <= left || x >= right) return 0;

    const t = (x - left) / obstacle.width;
    const h = obstacle.height;

    if (obstacle.type === "TABLE") {
        const rampUp = smoothStep(0, 0.35, t);
        const rampDown = 1 - smoothStep(0.65, 1, t);
        return -h * Math.min(rampUp, rampDown);
    }

    if (obstacle.type === "RAMP") {
        const rampUp = smoothStep(0, 0.72, t);
        const rampDown = 1 - smoothStep(0.88, 1, t);
        return -h * Math.min(rampUp, rampDown);
    }

    if (obstacle.type === "DOUBLE") {
        const first = Math.max(0, 1 - Math.abs(t - 0.27) / 0.20);
        const second = Math.max(0, 1 - Math.abs(t - 0.75) / 0.20);
        return -h * Math.max(first, second);
    }

    if (obstacle.type === "TRIPLE") {
        const first = Math.max(0, 1 - Math.abs(t - 0.18) / 0.15);
        const second = Math.max(0, 1 - Math.abs(t - 0.50) / 0.15);
        const third = Math.max(0, 1 - Math.abs(t - 0.82) / 0.15);
        return -h * Math.max(first, second, third);
    }

    if (obstacle.type === "WHOOPS") {
        const waves = Math.sin(t * Math.PI * 8);
        const envelope = Math.sin(t * Math.PI);
        return -Math.max(0, waves) * envelope * h;
    }

    return 0;
}

function terrainHeight(x) {
    let height =
        groundY +
        Math.sin(x * 0.0017) * 12 +
        Math.sin(x * 0.004) * 5;

    if (currentTrack >= 5) {
        height += Math.sin(x * 0.0009) * 16;
    }

    if (currentTrack >= 8) {
        height += Math.sin(x * 0.0025) * 9;
    }

    for (const obstacle of obstacles) {
        height += obstacleShape(obstacle, x);
    }

    return height;
}

function terrainSlope(x) {
    const sample = 4;
    return (terrainHeight(x + sample) - terrainHeight(x - sample)) / (sample * 2);
}

// ==========================================
// DÉPART DE COURSE
// ==========================================

function startRace() {
    readGarageChoices();
    prepareTrack();

    cameraX = 0;
    raceTime = 0;
    crashCount = 0;
    raceFinished = false;
    running = true;
    countdown = 3;

    bike.x = 120;
    bike.speed = 0;
    bike.verticalSpeed = 0;
    bike.angle = 0;
    bike.angularSpeed = 0;
    bike.onGround = true;
    bike.crashed = false;
    bike.crashTimer = 0;
    bike.invincible = 0;
    bike.y = terrainHeight(bike.x) - 25;

    opponents = [
        createOpponent("PILOTE 03", "HONDA", 600, 80),
        createOpponent("PILOTE 04", "KTM", 650, 40),
        createOpponent("PILOTE 05", "KAWASAKI", 620, 0)
    ];

    Object.keys(input).forEach(key => input[key] = false);

    [menu, garageScreen, championshipScreen, resultScreen]
        .forEach(screen => screen.classList.add("hidden"));

    hud.style.display = "flex";
    controls.style.display = "flex";

    startEngineSound();
    $("race-message").textContent = "3";

    lastTime = performance.now();
    requestAnimationFrame(loop);
}

function createOpponent(name, brand, speed, distance) {
    return {
        name,
        brand,
        color: bikeBrands[brand].color,
        distance,
        speed,
        maxSpeed: speed + Math.random() * 35,
        angle: 0
    };
}

// ==========================================
// COMMANDES CLAVIER
// ==========================================

window.addEventListener("keydown", event => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
        event.preventDefault();
    }

    const key = event.key.toLowerCase();

    if (event.key === "ArrowUp" || key === "z") input.gas = true;
    if (event.key === "ArrowDown" || key === "s") input.brake = true;
    if (event.key === "ArrowLeft" || key === "q") input.left = true;
    if (event.key === "ArrowRight" || key === "d") input.right = true;
    if (event.code === "Space") input.jump = true;
});

window.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();

    if (event.key === "ArrowUp" || key === "z") input.gas = false;
    if (event.key === "ArrowDown" || key === "s") input.brake = false;
    if (event.key === "ArrowLeft" || key === "q") input.left = false;
    if (event.key === "ArrowRight" || key === "d") input.right = false;
    if (event.code === "Space") input.jump = false;
});

// ==========================================
// COMMANDES TACTILES
// ==========================================

function bindHoldButton(id, property) {
    const button = $(id);

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        input[property] = true;
        button.setPointerCapture(event.pointerId);
    });

    button.addEventListener("pointerup", () => input[property] = false);
    button.addEventListener("pointercancel", () => input[property] = false);
    button.addEventListener("lostpointercapture", () => input[property] = false);
}

bindHoldButton("accelerate", "gas");
bindHoldButton("brake", "brake");
bindHoldButton("lean-left", "left");
bindHoldButton("lean-right", "right");
bindHoldButton("jump", "jump");

// ==========================================
// PHYSIQUE AMÉLIORÉE
// ==========================================

function updateBike(dt) {
    if (bike.crashed) {
        bike.crashTimer -= dt;
        bike.speed *= Math.pow(0.97, dt * 60);

        if (bike.crashTimer <= 0) {
            bike.crashed = false;
            bike.speed = 120;
            bike.angle = 0;
            bike.angularSpeed = 0;
            bike.verticalSpeed = 0;
            bike.onGround = true;
            bike.y = terrainHeight(bike.x) - 25;
            bike.invincible = 1.5;
        }
        return;
    }

    // Accélération et freinage.
    if (input.gas) bike.speed += bike.acceleration * dt;
    else bike.speed -= 100 * dt;

    if (input.brake) bike.speed -= bike.brakePower * dt;

    bike.speed = Math.max(0, Math.min(bike.speed, bike.maxSpeed));

    // Inclinaison du pilote en l'air.
    if (input.left) bike.angularSpeed -= 2.7 * dt;
    if (input.right) bike.angularSpeed += 2.7 * dt;

    if (!input.left && !input.right) {
        bike.angularSpeed *= Math.pow(0.91, dt * 60);
    }

    bike.angle += bike.angularSpeed * dt;
    bike.angularSpeed = Math.max(-2.8, Math.min(2.8, bike.angularSpeed));

    // Saut manuel.
    if (input.jump && bike.onGround && bike.speed > 120) {
        bike.verticalSpeed = -390 - bike.speed * 0.12;
        bike.onGround = false;
    }

    // Détection de la rampe : la pente ascendante propulse la moto.
    if (bike.onGround && bike.speed > 210 && !input.jump) {
        const slope = terrainSlope(bike.x);

        if (slope < -0.24) {
            bike.verticalSpeed = slope * bike.speed * 0.78;
            bike.verticalSpeed = Math.max(-620, bike.verticalSpeed);
            bike.onGround = false;
        }
    }

    // Mouvement horizontal.
    bike.x += bike.speed * dt;
    cameraX = bike.x;

    if (!bike.onGround) {
        bike.verticalSpeed += 900 * dt;
        bike.y += bike.verticalSpeed * dt;

        const ground = terrainHeight(bike.x) - 25;

        // Atterrissage.
        if (bike.y >= ground) {
            const impact = bike.verticalSpeed;
            bike.y = ground;
            bike.verticalSpeed = 0;
            bike.onGround = true;

            if (Math.abs(bike.angle) > 0.95 && impact > 180) {
                crash();
            } else {
                bike.angle *= 0.35;
                bike.angularSpeed *= 0.35;

                if (impact > 520 && bike.speed > 350) {
                    bike.speed *= 0.88;
                }
            }
        }
    } else {
        bike.y = terrainHeight(bike.x) - 25;

        const slope = terrainSlope(bike.x);
        const targetAngle = Math.atan(slope) * 0.7;
        bike.angle += (targetAngle - bike.angle) * 5 * dt;

        if (input.gas && bike.speed > 250) {
            bike.angle -= 0.08 * dt;
        }
    }

    if (bike.invincible > 0) bike.invincible -= dt;

    if (Math.abs(bike.angle) > 1.35 && bike.onGround && bike.speed > 220) {
        crash();
    }
}

function crash() {
    if (bike.crashed || bike.invincible > 0) return;

    bike.crashed = true;
    bike.crashTimer = 2.2;
    bike.speed = 0;
    crashCount++;

    playCrashSound();
    $("race-message").textContent = "CHUTE !";

    setTimeout(() => {
        if (running && !raceFinished) {
            $("race-message").textContent = "";
        }
    }, 1000);
}

// ==========================================
// ADVERSAIRES ET CLASSEMENT
// ==========================================

function updateOpponents(dt) {
    opponents.forEach((opponent, index) => {
        const variation = Math.sin(raceTime * 1.4 + index) * 18;
        opponent.distance += (opponent.maxSpeed + variation) * dt;
        opponent.angle = Math.sin(raceTime * 3 + index) * 0.08;
    });
}

function getStandings() {
    const riders = [
        { name: "TOI", distance: bike.x, color: bike.color },
        ...opponents.map(opponent => ({
            name: opponent.name,
            distance: opponent.distance,
            color: opponent.color
        }))
    ];

    riders.sort((a, b) => b.distance - a.distance);
    return riders;
}

function updateHUD() {
    $("timer").textContent = raceTime.toFixed(2);
    $("speed").textContent = Math.round(bike.speed * 0.32);

    const standings = getStandings();
    const position = standings.findIndex(rider => rider.name === "TOI") + 1;

    $("position").textContent = `${position}/4`;
    $("lap").textContent = championshipMode
        ? `${championshipRace + 1}/10`
        : "1/1";
}

// ==========================================
// FIN DE COURSE ET CHAMPIONNAT
// ==========================================

function finishRace() {
    if (raceFinished) return;

    raceFinished = true;
    running = false;
    stopEngineSound();

    const standings = getStandings();
    const position = standings.findIndex(rider => rider.name === "TOI") + 1;
    const pointsTable = [25, 22, 20, 18];

    if (championshipMode) {
        standings.forEach((rider, index) => {
            if (rider.name === "TOI") {
                championshipPoints[0] += pointsTable[index] || 0;
            } else {
                const opponentIndex = opponents.findIndex(o => o.name === rider.name);
                if (opponentIndex >= 0) {
                    championshipPoints[opponentIndex + 1] += pointsTable[index] || 0;
                }
            }
        });
    }

    $("result-title").textContent =
        position === 1 ? "VICTOIRE !" : "COURSE TERMINÉE";

    const rows = standings.map((rider, index) =>
        `<div>${index + 1}. <span style="color:${rider.color}">${rider.name}</span></div>`
    ).join("");

    let extra = `
        <p><strong>${tracks[currentTrack].name}</strong></p>
        <p>Temps : ${raceTime.toFixed(2)} s</p>
        <p>Chutes : ${crashCount}</p>
        <h3>CLASSEMENT DE LA COURSE</h3>
        ${rows}
    `;

    if (championshipMode) {
        const sortedPoints = [
            { name: "TOI", points: championshipPoints[0], color: bike.color },
            ...opponents.map((opponent, index) => ({
                name: opponent.name,
                points: championshipPoints[index + 1],
                color: opponent.color
            }))
        ].sort((a, b) => b.points - a.points);

        extra += "<h3>CLASSEMENT DU CHAMPIONNAT</h3>";

        extra += sortedPoints.map((rider, index) =>
            `<div>${index + 1}. <span style="color:${rider.color}">${rider.name}</span> — ${rider.points} pts</div>`
        ).join("");

        $("next-race").textContent =
            championshipRace < tracks.length - 1
                ? "COURSE SUIVANTE"
                : "TERMINER LE CHAMPIONNAT";
    } else {
        $("next-race").textContent = "REJOUER";
    }

    $("result-content").innerHTML = extra;
    showScreen(resultScreen);
}

// ==========================================
// DÉCOR
// ==========================================

function drawBackground() {
    const track = tracks[currentTrack];

    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, track.sky);
    gradient.addColorStop(1, "#e5e9d8");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#fff4b0";
    ctx.beginPath();
    ctx.arc(W * 0.82, H * 0.18, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#718b83";
    ctx.beginPath();
    ctx.moveTo(0, groundY - 100);

    for (let x = 0; x <= W + 50; x += 50) {
        const y = groundY - 110 -
            Math.sin((x + cameraX * 0.12) * 0.008) * 65;
        ctx.lineTo(x, y);
    }

    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    drawStands();
}

function drawStands() {
    const standX = 260 - (cameraX * 0.35) % 500;

    for (let index = -1; index < 4; index++) {
        const x = standX + index * 500;

        ctx.fillStyle = "#444";
        ctx.fillRect(x, groundY - 145, 210, 45);

        ctx.fillStyle = "#222";
        ctx.fillRect(x - 8, groundY - 153, 226, 10);

        for (let j = 0; j < 20; j++) {
            ctx.fillStyle = ["#ff3030", "#1685ff", "#fff", "#b6ff00"][j % 4];
            ctx.beginPath();
            ctx.arc(x + 8 + j * 10, groundY - 120 - (j % 3) * 7, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = "#fff";
        ctx.font = "bold 16px Arial";
        ctx.fillText("MX RACING", x + 48, groundY - 160);
    }
}

function drawTerrain() {
    const track = tracks[currentTrack];

    ctx.beginPath();
    ctx.moveTo(0, H);

    for (let x = 0; x <= W + 5; x += 4) {
        ctx.lineTo(x, terrainHeight(cameraX + x));
    }

    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = track.ground;
    ctx.fill();

    ctx.strokeStyle = "#5e402b";
    ctx.lineWidth = 5;
    ctx.beginPath();

    for (let x = 0; x <= W + 5; x += 4) {
        const y = terrainHeight(cameraX + x);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.stroke();

    // Petite bande de terre au-dessus du terrain.
    ctx.strokeStyle = "#c69a68";
    ctx.lineWidth = 3;
    ctx.beginPath();

    for (let x = 0; x <= W + 5; x += 4) {
        const y = terrainHeight(cameraX + x) - 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.stroke();
}

function drawFinishLine() {
    const finishX = tracks[currentTrack].length - cameraX;

    if (finishX < -50 || finishX > W + 50) return;

    const y = terrainHeight(tracks[currentTrack].length);

    ctx.fillStyle = "#111";
    ctx.fillRect(finishX, y - 100, 8, 100);

    const size = 18;

    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 4; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? "#fff" : "#111";
            ctx.fillRect(finishX - 28 + col * size, y - 100 + row * size, size, size);
        }
    }

    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px Arial";
    ctx.fillText("ARRIVÉE", finishX - 40, y - 110);
}

function drawStartLine() {
    if (cameraX > 250) return;

    const x = 180 - cameraX;
    const y = terrainHeight(180);

    ctx.fillStyle = "#111";
    ctx.fillRect(x, y - 80, 5, 80);

    ctx.fillStyle = "#fff";
    ctx.fillRect(x - 20, y - 80, 40, 15);

    ctx.fillStyle = "#111";
    ctx.font = "bold 13px Arial";
    ctx.fillText("DÉPART", x - 30, y - 90);
}

// ==========================================
// MOTOS EN COURSE
// ==========================================

function drawBike(x, y, angle, number, brand, color, isPlayer = false) {
    const design = bikeBrands[brand] || bikeBrands.YAMAHA;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const scale = isPlayer ? 1 : 0.85;
    ctx.scale(scale, scale);

    const wheelRotation = performance.now() * 0.008;

    function wheel(wx, wy) {
        ctx.save();
        ctx.translate(wx, wy);

        ctx.fillStyle = "#101010";
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(wheelRotation);

        for (let i = 0; i < 24; i++) {
            ctx.rotate(Math.PI / 12);
            ctx.fillStyle = "#333";
            ctx.fillRect(-2, -23, 4, 6);
        }

        ctx.strokeStyle = "#c5c5c5";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#999";
        ctx.lineWidth = 1;

        for (let i = 0; i < 12; i++) {
            ctx.rotate(Math.PI / 6);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -13);
            ctx.stroke();
        }

        ctx.restore();

        ctx.fillStyle = "#777";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    wheel(-32, 13);
    wheel(34, 13);

    ctx.strokeStyle = "#999";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-32, 13);
    ctx.lineTo(-8, -15);
    ctx.lineTo(13, -13);
    ctx.lineTo(34, 13);
    ctx.lineTo(-5, -4);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "#555";
    ctx.fillRect(-9, -12, 28, 20);

    ctx.strokeStyle = "#bbb";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-7, -13);
    ctx.quadraticCurveTo(-20, -27, -29, -23);
    ctx.stroke();

    ctx.strokeStyle = "#ccc";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(13, -17);
    ctx.lineTo(34, 13);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-13, -23);
    ctx.lineTo(-4, -33);
    ctx.lineTo(13, -30);
    ctx.lineTo(24, -16);
    ctx.lineTo(15, -9);
    ctx.lineTo(-8, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = design.secondary;
    ctx.beginPath();
    ctx.moveTo(-10, -25);
    ctx.lineTo(9, -27);
    ctx.lineTo(17, -19);
    ctx.lineTo(-5, -17);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-43, -4);
    ctx.lineTo(-34, -18);
    ctx.lineTo(-16, -24);
    ctx.lineTo(-22, -15);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(23, -15);
    ctx.lineTo(43, -10);
    ctx.lineTo(49, -5);
    ctx.lineTo(31, -8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#151515";
    ctx.beginPath();
    ctx.moveTo(-22, -27);
    ctx.lineTo(-10, -35);
    ctx.lineTo(13, -31);
    ctx.lineTo(17, -26);
    ctx.closePath();
    ctx.fill();

    // Équipement du joueur.
    const suitColor = isPlayer ? colors[bike.suit] : "#252525";
    const bootColor = isPlayer ? colors[bike.boots] : "#ddd";
    const gloveColor = isPlayer ? colors[bike.gloves] : "#222";
    const helmetColor = isPlayer ? colors[bike.helmet] : "#eee";
    const gogglesColor = isPlayer ? colors[bike.goggles] : "#111";

    ctx.strokeStyle = suitColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-5, -26);
    ctx.lineTo(-3, -9);
    ctx.lineTo(10, -5);
    ctx.stroke();

    ctx.fillStyle = bootColor;
    ctx.fillRect(4, -9, 12, 6);

    ctx.strokeStyle = suitColor;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2, -31);
    ctx.lineTo(9, -47);
    ctx.stroke();

    ctx.strokeStyle = suitColor;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(7, -44);
    ctx.lineTo(23, -34);
    ctx.stroke();

    ctx.fillStyle = gloveColor;
    ctx.beginPath();
    ctx.arc(24, -34, 4, 0, Math.PI * 2);
    ctx.fill();

    if (isPlayer && bike.leatt) {
        ctx.strokeStyle = "#111";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(7, -40, 8, 0, Math.PI);
        ctx.stroke();
    }

    ctx.fillStyle = helmetColor;
    ctx.beginPath();
    ctx.arc(8, -54, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = gogglesColor;
    ctx.fillRect(13, -55, 9, 4);

    ctx.fillStyle = design.dark;
    ctx.font = "bold 9px Arial";
    ctx.fillText(number, -4, -16);

    ctx.restore();
}

function drawOpponents() {
    opponents.forEach(opponent => {
        const x = W * 0.42 + opponent.distance - cameraX;

        if (x < -100 || x > W + 100) return;

        const y = terrainHeight(opponent.distance) - 25;

        drawBike(
            x,
            y,
            opponent.angle,
            "03",
            opponent.brand,
            opponent.color,
            false
        );
    });
}

function drawDust() {
    if (bike.speed < 100 || bike.crashed) return;

    for (let i = 0; i < 3; i++) {
        const x = W * 0.42 - 35 - Math.random() * 25;
        const y = bike.y + 10 + Math.random() * 12;

        ctx.fillStyle = `rgba(190,150,105,${Math.random() * 0.25})`;
        ctx.beginPath();
        ctx.arc(x, y, 5 + Math.random() * 8, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==========================================
// AFFICHAGE GLOBAL
// ==========================================

function drawWorld() {
    drawBackground();
    drawTerrain();
    drawStartLine();
    drawFinishLine();
    drawOpponents();
    drawDust();

    const playerX = W * 0.42;

    if (bike.crashed) {
        ctx.save();
        ctx.translate(playerX, bike.y);
        ctx.rotate(bike.angle + 1.2);
        drawBike(0, 0, 0, bike.number, bike.brand, bike.color, true);
        ctx.restore();
    } else if (
        bike.invincible <= 0 ||
        Math.floor(performance.now() / 100) % 2 === 0
    ) {
        drawBike(
            playerX,
            bike.y,
            bike.angle,
            bike.number,
            bike.brand,
            bike.color,
            true
        );
    }

    ctx.fillStyle = "#111b";
    ctx.fillRect(W - 235, 15, 220, 35);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px Arial";
    ctx.fillText(tracks[currentTrack].name, W - 225, 38);

    ctx.fillStyle = "#111b";
    ctx.fillRect(15, 15, 175, 32);

    ctx.fillStyle = bike.color;
    ctx.font = "bold 14px Arial";
    ctx.fillText(`${bike.brand} N°${bike.number}`, 25, 36);
}

// ==========================================
// BOUCLE DE JEU
// ==========================================

function update(dt) {
    if (countdown > 0) {
        countdown -= dt;

        const number = Math.ceil(countdown);
        $("race-message").textContent = number > 0 ? number : "GO !";

        if (countdown <= 0) {
            $("race-message").textContent = "";
        }
        return;
    }

    raceTime += dt;

    updateBike(dt);
    updateOpponents(dt);
    updateHUD();
    updateEngineSound();

    if (bike.x >= tracks[currentTrack].length) {
        finishRace();
    }
}

function loop(timestamp) {
    if (!running) return;

    const dt = Math.min((timestamp - lastTime) / 1000, 0.035);
    lastTime = timestamp;

    update(dt);
    drawWorld();

    if (running) {
        requestAnimationFrame(loop);
    }
}

// ==========================================
// MENU ANIMÉ
// ==========================================

function drawMenuBackground() {
    if (!menu.classList.contains("hidden")) {
        drawBackground();
        drawTerrain();

        drawBike(
            W * 0.45,
            terrainHeight(cameraX + W * 0.45) - 25,
            0,
            bike.number,
            bike.brand,
            bike.color,
            true
        );

        const brands = Object.keys(bikeBrands);
        ctx.font = "bold 13px Arial";

        brands.forEach((brand, index) => {
            const x = 20 + index * 110;

            ctx.fillStyle = bikeBrands[brand].color;
            ctx.fillRect(x, H - 42, 100, 25);

            ctx.fillStyle = "#fff";
            ctx.fillText(brand, x + 10, H - 25);
        });
    }

    requestAnimationFrame(drawMenuBackground);
}

requestAnimationFrame(drawMenuBackground);

// ==========================================
// MODE PAYSAGE
// ==========================================

async function activateLandscape() {
    try {
        if (screen.orientation && screen.orientation.lock) {
            await screen.orientation.lock("landscape");
        }
    } catch (error) {
        console.log("Orientation paysage à activer manuellement.");
    }
}

activateLandscape();

window.addEventListener("orientationchange", () => {
    setTimeout(resize, 250);
});

// ==========================================
// INSTALLATION PWA
// ==========================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            await navigator.serviceWorker.register("./service-worker.js");
            console.log("MX RACING : application activée !");
        } catch (error) {
            console.error("Erreur d'activation de l'application :", error);
        }
    });
}

// ==========================================
// INITIALISATION
// ==========================================

buildTrackSelector();
updateGarageSummary();
showScreen(menu);