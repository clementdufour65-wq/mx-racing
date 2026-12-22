
"use strict";

// ==========================================
// MX RACING 3.0
// ==========================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const $ = id => document.getElementById(id);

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

const tracks = [
    {
        name: "RED VALLEY",
        sky: "#83c9ed",
        ground: "#9b6b3e",
        length: 4200,
        difficulty: "FACILE"
    },
    {
        name: "DUST ARENA",
        sky: "#f1b66f",
        ground: "#95613c",
        length: 4700,
        difficulty: "MOYEN"
    },
    {
        name: "EXTREME HILLS",
        sky: "#91b8d5",
        ground: "#72513b",
        length: 5200,
        difficulty: "DIFFICILE"
    }
];

let currentTrack = 0;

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
    color: "#b6ff00",
    number: "02",
    model: 450,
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

let opponents = [];

const obstacleSets = [
    [500, 780, 1100, 1450, 1900, 2300, 2750, 3200, 3650, 3950],
    [450, 700, 1050, 1350, 1750, 2200, 2550, 3000, 3450, 3900, 4350],
    [400, 650, 950, 1250, 1600, 1950, 2350, 2700, 3100, 3500, 3900, 4400, 4900]
];

let obstacles = [];

function resize() {
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    W = window.innerWidth;
    H = window.innerHeight;
    groundY = H * 0.72;
}

window.addEventListener("resize", resize);
resize();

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
}

$("play-button").addEventListener("click", () => {
    championshipMode = false;
    currentTrack = 0;
    startRace();
});

$("garage-button").addEventListener("click", () => {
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

$("save-garage").addEventListener("click", () => {
    bike.color = $("bike-color").value;
    bike.number = $("bike-number").value;
    bike.model = Number($("bike-model").value);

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

    showMenu();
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
    } else {
        showMenu();
    }
});

function updateChampionshipInfo() {
    $("championship-info").innerHTML =
        tracks.map((track, i) =>
            `${i + 1}. ${track.name} — ${track.difficulty}`
        ).join("<br>");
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

    const pitch = 55 + bike.speed * 0.18;
    engineOscillator.frequency.setTargetAtTime(
        pitch,
        soundContext.currentTime,
        0.08
    );

    const volume = running && !bike.crashed ? 0.018 + bike.speed / 30000 : 0;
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
// CIRCUITS ET TERRAIN
// ==========================================

function terrainHeight(x) {
    const track = tracks[currentTrack];

    let height =
        groundY +
        Math.sin(x * 0.0017) * 28 +
        Math.sin(x * 0.004) * 13 +
        Math.sin(x * 0.0007) * 20;

    // Zones de bosses et de sauts
    for (const obstacle of obstacles) {
        const distance = Math.abs(x - obstacle.x);

        if (distance < obstacle.width / 2) {
            const t = distance / (obstacle.width / 2);
            const bump = Math.sin((1 - t) * Math.PI) * obstacle.height;
            height -= bump;
        }
    }

    // Variations selon le circuit
    if (currentTrack === 1) {
        height += Math.sin(x * 0.006) * 10;
    }

    if (currentTrack === 2) {
        height += Math.sin(x * 0.009) * 17;
    }

    return height;
}

function prepareTrack() {
    obstacles = [];

    const positions = obstacleSets[currentTrack];

    positions.forEach((position, index) => {
        let type;

        if (index % 4 === 0) type = "TABLE";
        else if (index % 4 === 1) type = "DOUBLE";
        else if (index % 4 === 2) type = "WHOOPS";
        else type = "BOSSE";

        obstacles.push({
            x: position,
            width: type === "TABLE" ? 150 :
                   type === "DOUBLE" ? 130 :
                   type === "WHOOPS" ? 110 : 85,
            height: type === "TABLE" ? 55 :
                    type === "DOUBLE" ? 48 :
                    type === "WHOOPS" ? 30 : 35,
            type
        });
    });
}

// ==========================================
// DÉPART DE COURSE
// ==========================================

function startRace() {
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
        createOpponent("PILOTE 03", "#1685ff", 600, -45),
        createOpponent("PILOTE 04", "#ff8c00", 650, -100),
        createOpponent("PILOTE 05", "#ff3030", 620, -150)
    ];

    input.gas = false;
    input.brake = false;
    input.left = false;
    input.right = false;
    input.jump = false;

    showScreen(menu);
    menu.classList.add("hidden");
    hud.style.display = "flex";
    controls.style.display = "flex";

    startEngineSound();

    $("race-message").textContent = "3";

    lastTime = performance.now();
    requestAnimationFrame(loop);
}

function createOpponent(name, color, speed, offset) {
    return {
        name,
        color,
        distance: offset,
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

    if (event.key === "ArrowUp" || event.key.toLowerCase() === "z") input.gas = true;
    if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") input.brake = true;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "q") input.left = true;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") input.right = true;
    if (event.code === "Space") input.jump = true;
});

window.addEventListener("keyup", event => {
    if (event.key === "ArrowUp" || event.key.toLowerCase() === "z") input.gas = false;
    if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") input.brake = false;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "q") input.left = false;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") input.right = false;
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

    button.addEventListener("pointerup", () => {
        input[property] = false;
    });

    button.addEventListener("pointercancel", () => {
        input[property] = false;
    });

    button.addEventListener("lostpointercapture", () => {
        input[property] = false;
    });
}

bindHoldButton("accelerate", "gas");
bindHoldButton("brake", "brake");
bindHoldButton("lean-left", "left");
bindHoldButton("lean-right", "right");
bindHoldButton("jump", "jump");

// ==========================================
// PHYSIQUE DE LA MOTO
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

    if (input.gas) {
        bike.speed += bike.acceleration * dt;
    } else {
        bike.speed -= 100 * dt;
    }

    if (input.brake) {
        bike.speed -= bike.brakePower * dt;
    }

    bike.speed = Math.max(0, Math.min(bike.speed, bike.maxSpeed));

    // Inclinaison de la moto
    if (input.left) bike.angularSpeed -= 2.7 * dt;
    if (input.right) bike.angularSpeed += 2.7 * dt;

    if (!input.left && !input.right) {
        bike.angularSpeed *= Math.pow(0.91, dt * 60);
    }

    bike.angle += bike.angularSpeed * dt;
    bike.angularSpeed = Math.max(-2.8, Math.min(2.8, bike.angularSpeed));

    // Saut
    if (input.jump && bike.onGround && bike.speed > 120) {
        bike.verticalSpeed = -390 - bike.speed * 0.12;
        bike.onGround = false;
        bike.angularSpeed += (input.left ? -0.5 : input.right ? 0.5 : 0);
    }

    const oldY = bike.y;

    if (!bike.onGround) {
        bike.verticalSpeed += 900 * dt;
        bike.y += bike.verticalSpeed * dt;

        // Contrôle de l'assiette en l'air
        if (input.left) bike.angle -= 1.7 * dt;
        if (input.right) bike.angle += 1.7 * dt;

        const floor = terrainHeight(bike.x) - 25;

        if (bike.y >= floor) {
            const impact = bike.verticalSpeed;
            bike.y = floor;
            bike.verticalSpeed = 0;
            bike.onGround = true;

            if (Math.abs(bike.angle) > 0.95 && impact > 180) {
                crash();
            } else {
                bike.angle *= 0.35;
            }
        }
    } else {
        bike.y = terrainHeight(bike.x) - 25;

        // Wheeling léger à l'accélération
        const targetAngle = input.gas && bike.speed > 250 ? -0.10 : 0;
        bike.angle += (targetAngle - bike.angle) * 4 * dt;
    }

    bike.x += bike.speed * dt;
    cameraX = bike.x;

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
        {
            name: "TOI",
            distance: bike.x,
            color: bike.color
        },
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
    $("lap").textContent = "1/1";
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
        <p>Temps : ${raceTime.toFixed(2)} s</p>
        <p>Chutes : ${crashCount}</p>
        <h3>CLASSEMENT DE LA COURSE</h3>
        ${rows}
    `;

    if (championshipMode) {
        const sortedPoints = [
            { name: "TOI", points: championshipPoints[0], color: bike.color },
            ...opponents.map((opponent, i) => ({
                name: opponent.name,
                points: championshipPoints[i + 1],
                color: opponent.color
            }))
        ].sort((a, b) => b.points - a.points);

        extra += "<h3>CHAMPIONNAT</h3>";
        extra += sortedPoints.map((rider, i) =>
            `<div>${i + 1}. <span style="color:${rider.color}">${rider.name}</span> — ${rider.points} pts</div>`
        ).join("");

        $("next-race").textContent =
            championshipRace < tracks.length - 1 ? "COURSE SUIVANTE" : "TERMINER";
    } else {
        $("next-race").textContent = "REJOUER";
        $("next-race").onclick = () => {
            $("next-race").onclick = null;
            startRace();
        };
    }

    $("result-content").innerHTML = extra;
    showScreen(resultScreen);
}

// ==========================================
// DÉCOR ET GRAPHISMES
// ==========================================

function drawBackground() {
    const track = tracks[currentTrack];

    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, track.sky);
    gradient.addColorStop(1, "#e5e9d8");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Soleil
    ctx.fillStyle = "#fff4b0";
    ctx.beginPath();
    ctx.arc(W * 0.82, H * 0.18, 38, 0, Math.PI * 2);
    ctx.fill();

    // Montagnes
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

    // Public et tribunes
    drawStands();
}

function drawStands() {
    const standX = 260 - (cameraX * 0.35) % 500;

    for (let i = -1; i < 4; i++) {
        const x = standX + i * 500;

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

    for (let screenX = 0; screenX <= W + 5; screenX += 5) {
        const worldX = cameraX + screenX;
        const y = terrainHeight(worldX);
        ctx.lineTo(screenX, y);
    }

    ctx.lineTo(W, H);
    ctx.closePath();

    ctx.fillStyle = track.ground;
    ctx.fill();

    // Surface de terre
    ctx.strokeStyle = "#5e402b";
    ctx.lineWidth = 5;
    ctx.beginPath();

    for (let screenX = 0; screenX <= W + 5; screenX += 5) {
        const y = terrainHeight(cameraX + screenX);
        if (screenX === 0) ctx.moveTo(screenX, y);
        else ctx.lineTo(screenX, y);
    }

    ctx.stroke();

    // Petites pierres
    for (let i = 0; i < 35; i++) {
        const x = (i * 127 - cameraX * 0.8) % W;
        const y = terrainHeight(cameraX + x) + 15;

        ctx.fillStyle = "#5d432f";
        ctx.fillRect((x + W) % W, y, 4, 3);
    }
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
            ctx.fillRect(
                finishX - 28 + col * size,
                y - 100 + row * size,
                size,
                size
            );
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
// DESSIN DES MOTOS
// ==========================================

function drawBike(x, y, color, angle, number, isPlayer = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const scale = isPlayer ? 1 : 0.85;
    ctx.scale(scale, scale);

    // Ombre
    ctx.fillStyle = "#0005";
    ctx.beginPath();
    ctx.ellipse(0, 23, 45, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Roues
    ctx.fillStyle = "#171717";
    ctx.beginPath();
    ctx.arc(-28, 12, 17, 0, Math.PI * 2);
    ctx.arc(31, 12, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#aaa";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-28, 12, 9, 0, Math.PI * 2);
    ctx.arc(31, 12, 9, 0, Math.PI * 2);
    ctx.stroke();

    // Cadre
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-28, 12);
    ctx.lineTo(-8, -9);
    ctx.lineTo(31, 12);
    ctx.lineTo(12, -9);
    ctx.lineTo(-28, 12);
    ctx.stroke();

    // Carénage
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-20, -8);
    ctx.lineTo(-6, -23);
    ctx.lineTo(21, -19);
    ctx.lineTo(31, -5);
    ctx.lineTo(5, 0);
    ctx.lineTo(-19, -1);
    ctx.closePath();
    ctx.fill();

    // Selle
    ctx.fillStyle = "#151515";
    ctx.fillRect(-13, -27, 30, 7);

    // Pilote
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-2, -24);
    ctx.lineTo(8, -43);
    ctx.lineTo(22, -30);
    ctx.stroke();

    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(7, -48, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.fillRect(0, -57, 14, 8);

    // Numéro
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px Arial";
    ctx.fillText(number, -5, -8);

    ctx.restore();
}

function drawOpponents() {
    opponents.forEach(opponent => {
        const x = W * 0.42 + opponent.distance - cameraX;
        if (x < -100 || x > W + 100) return;

        const y = terrainHeight(opponent.distance) - 25;
        drawBike(x, y, opponent.color, opponent.angle, "03", false);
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
        drawBike(0, 0, bike.color, 0, bike.number, true);
        ctx.restore();
    } else if (bike.invincible <= 0 || Math.floor(performance.now() / 100) % 2 === 0) {
        drawBike(playerX, bike.y, bike.color, bike.angle, bike.number, true);
    }

    // Nom du circuit
    ctx.fillStyle = "#111b";
    ctx.fillRect(W - 190, 15, 175, 35);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px Arial";
    ctx.fillText(tracks[currentTrack].name, W - 180, 38);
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
// ÉCRAN DE DÉPART
// ==========================================

function drawMenuBackground() {
    drawBackground();
    drawTerrain();
    drawBike(W * 0.45, terrainHeight(cameraX + W * 0.45) - 25,
        bike.color, 0, bike.number, true);
}

function menuAnimation() {
    if (running) return;
    drawMenuBackground();
    requestAnimationFrame(menuAnimation);
}

menuAnimation();


// ==========================================
// MODE PAYSAGE MOBILE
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

document.addEventListener("DOMContentLoaded", () => {
    activateLandscape();
});

window.addEventListener("orientationchange", () => {
    setTimeout(() => {
        resize();
    }, 250);
});

// Demande le mode paysage au lancement d'une course
const originalStartRace = startRace;

startRace = function() {
    activateLandscape();
    originalStartRace();
};
// ==========================================
// MX RACING - INSTALLATION PWA
// ==========================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            const registration = await navigator.serviceWorker.register(
                "./service-worker.js"
            );

            console.log("MX RACING : application activée !");

        } catch (error) {
            console.error(
                "Erreur d'activation de l'application :",
                error
            );
        }
    });
}