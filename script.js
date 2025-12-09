const canvas = document.getElementById("gamecanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const startBtn = document.getElementById("start-btn");

const cw = canvas.width;
const ch = canvas.height;

const PIXEL = 4;

let gameState = "start";

let keys = { left: false, right: false };

const player = {
    width: 24,
    height: 24,
    x: cw / 2 - 12,
    y: ch - 40,
    speed: 5
};

let enemies = [];
let orbs = [];

let enemySpawnTimer = 0;
let orbSpawnTimer = 0;

let score = 0;
let lives = 3;
let bestScore = parseInt(localStorage.getItem("pixel-dodge-best") || "0", 10);
bestScoreEl.textContent = bestScore;

document.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = true;
    if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = true;

    if ((e.key === "Enter" || e.key === " ") && gameState !== "playing") {
       startGame();
    }
});
document.addEventListener("keyup", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = false;
    if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = false;
});

startBtn.addEventListener("click", startGame);

function pixelRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
        Math.floor(x / PIXEL) * PIXEL,
        Math.floor(y / PIXEL) * PIXEL,
        Math.floor(w / PIXEL) * PIXEL,
        Math.floor(h / PIXEL) * PIXEL
    );
}

function randRange(min, max) {
    return Math.random() * (max - min) + min;
}

function rectCollision(a, b) {
    return !(
        a.x > b.x + b.width ||
        a.x + a.width < b.x ||
        a.y > b.y + b.height ||
        a.y + a.height < b.y
    );
}

function startGame() {
    gameState = "playing";
    score = 0;
    lives = 3;
    enemies = [];
    orbs = [];
    enemySpawnTimer = 0;
    orbSpawnTimer = 0;
    player.x = cw / 2 - player.width / 2;
    updateHUD();
    overlay.classList.add("hidden");
}

function gameOver() {
    gameState = "gameover";

    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("pixel-dodge-best", bestScore.toString());
    }

    overlayTitle.textContent = "GAME OVER";
    overlayMessage.textContent = `Final Score: ${score}`;
    startBtn.textContent = "Play Again";
    overlay.classList.remove("hidden");
    updateHUD();
}

function updateHUD() {
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    bestScoreEl.textContent = bestScore;
}

// GAME LOOP
function update() {
    if (gameState !== "playing") {
        draw();
        return requestAnimationFrame(update);
    }

    // PLAYER MOVE
    if (keys.left) player.x -= player.speed;
    if (keys.right) player.x += player.speed;
    player.x = Math.max(0, Math.min(player.x, cw - player.width));

    // ENEMY SPAWNING
    if (++enemySpawnTimer > 40) {
        enemySpawnTimer = 0;
        const s = randRange(18, 32);
        enemies.push({
            x: randRange(0, cw - s),
            y: -30,
            width: s,
            height: s,
            speed: randRange(2, 4)
        });
    }

    enemies = enemies.filter(e => {
        e.y += e.speed;

        if (rectCollision(player, e)) {
            lives--;
            if (lives <= 0) {
                gameOver();
            }
            return false;
        }
        return e.y < ch + 50;
    });

    // ORB SPAWNING
    if (++orbSpawnTimer > 90) {
        orbSpawnTimer = 0;
        const s = 10;
        orbs.push({
            x: randRange(0, cw - s),
            y: -20,
            width: s,
            height: s,
            speed: randRange(2, 3)
        });
    }

    orbs = orbs.filter(o => {
        o.y += o.speed;
        if (rectCollision(player, o)) {
            score += 10;
            return false;
        }
        return o.y < ch + 50;
    });

    score += 1;
    updateHUD();

    draw();
    requestAnimationFrame(update);
}

// DRAWING
function draw() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, cw, ch);

    pixelRect(player.x, player.y, player.width, player.height, "#FFE100");

    enemies.forEach(e => {
        pixelRect(e.x, e.y, e.width, e.height, "#FF2222");
    });

    orbs.forEach(o => {
        pixelRect(o.x, o.y, o.width, o.height, "#FFFFFF");
    });
}

// Overlay intro text
overlayTitle.textContent = "PIXEL DODGE";
overlayMessage.textContent = "Avoid blocks. Collect pixels.";
startBtn.textContent = "Start";

// START LOOP
requestAnimationFrame(update);
