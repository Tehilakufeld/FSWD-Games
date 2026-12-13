/**
 * משחק 1: תפיסת אוכל לארנב (Rabbit Food Catcher)
 * כולל תנועת אלמנטים ישירות ב-DOM, עליית רמת קושי אוטומטית לפי זמן שחלף ושמירת תוצאות ב-localStorage.
 */

const DIFFICULTY_LEVELS = {
    easy:   { fallSpeed: 3.2, spawnInterval: 1050, hazardChance: 0.15, label: "קל" },
    medium: { fallSpeed: 5.2, spawnInterval: 700,  hazardChance: 0.25, label: "בינוני" },
    hard:   { fallSpeed: 7.5, spawnInterval: 450,  hazardChance: 0.32, label: "קשה" }
};

// זמני מעבר אוטומטיים בין שלבים (בשניות מתחילת המשחק)
const MEDIUM_TIME_SECONDS = 20;
const HARD_TIME_SECONDS = 45;

// ספי פסילה קבועים
const MAX_LIVES = 3;
const MAX_MISSED_FOOD = 5;

// מאגר המאכלים האהובים על הארנב
const RABBIT_FOOD_POOL = [
    { emoji: "🥕", type: "food", points: 10 },
    { emoji: "🥬", type: "food", points: 10 },
    { emoji: "🍎", type: "food", points: 10 },
    { emoji: "🥦", type: "food", points: 10 },
    { emoji: "🍓", type: "food", points: 10 },
    { emoji: "⭐", type: "bonus", points: 25 }
];
const FOX_HAZARD = { emoji: "🦊", type: "hazard", points: 0 };

let score = 0;
let lives = MAX_LIVES;
let missedFood = 0;
let elapsedSeconds = 0;
let rabbitX = 335;
let isGameRunning = false;
let currentDifficulty = "easy";
let fallingItems = [];
let spawnTimerId = null;
let difficultyTimerId = null;
let animationFrameId = null;

const keysPressed = { ArrowLeft: false, ArrowRight: false };

const boardEl = document.getElementById("game-board");
const rabbitEl = document.getElementById("basket");
const scoreEl = document.getElementById("score-display");
const livesEl = document.getElementById("lives-display");
const missedEl = document.getElementById("missed-display");
const difficultyEl = document.getElementById("difficulty-display");
const highScoreEl = document.getElementById("high-score-display");

function getActivePlayer() {
    if (typeof getCurrentUsername === "function") {
        const cookieUser = getCurrentUsername();
        if (cookieUser && cookieUser !== "Guest") return cookieUser;
    }
    const currentUser = localStorage.getItem("fswd2_currentUser");
    return currentUser && currentUser.trim() !== "" ? currentUser : "Guest";
}

function loadHighScore() {
    if (typeof loadFromStorage !== "function") return 0;
    const activities = loadFromStorage(ACTIVITIES_KEY, []);
    const player = getActivePlayer();
    const userScores = activities
        .filter(act => act.game === "FruitCatcher" && act.username === player && typeof act.score === "number")
        .map(act => act.score);

    const best = userScores.length > 0 ? Math.max(...userScores) : 0;
    highScoreEl.textContent = best;
    return best;
}

function resetGameState() {
    stopGameLoops();
    score = 0;
    lives = MAX_LIVES;
    missedFood = 0;
    elapsedSeconds = 0;
    currentDifficulty = "easy";

    fallingItems.forEach(item => item.element.remove());
    fallingItems = [];

    const boardWidth = boardEl.clientWidth || 750;
    const rabbitWidth = rabbitEl.offsetWidth || 85;
    rabbitX = (boardWidth - rabbitWidth) / 2;
    rabbitEl.style.left = `${rabbitX}px`;

    updateHUD();
    loadHighScore();
}

function updateHUD() {
    scoreEl.textContent = score;
    livesEl.textContent = lives > 0 ? "❤️".repeat(lives) : "💔";
    missedEl.textContent = `${missedFood}/${MAX_MISSED_FOOD}`;
    difficultyEl.textContent = DIFFICULTY_LEVELS[currentDifficulty].label;
}

function updateSpawnTimer() {
    if (spawnTimerId) {
        clearInterval(spawnTimerId);
    }
    const settings = DIFFICULTY_LEVELS[currentDifficulty];
    spawnTimerId = setInterval(spawnItem, settings.spawnInterval);
}

function handleTimeProgression() {
    if (!isGameRunning) return;
    elapsedSeconds++;

    let targetDifficulty = "easy";
    if (elapsedSeconds >= HARD_TIME_SECONDS) {
        targetDifficulty = "hard";
    } else if (elapsedSeconds >= MEDIUM_TIME_SECONDS) {
        targetDifficulty = "medium";
    }

    if (targetDifficulty !== currentDifficulty) {
        currentDifficulty = targetDifficulty;
        updateSpawnTimer();
        updateHUD();
        playLevelUpSound();

        const centerBoardX = (boardEl.clientWidth || 750) / 2 - 85;
        const levelMsg = currentDifficulty === "medium"
            ? "⬆️ רמה בינונית! קצב מהיר יותר"
            : "🔥 רמה קשה! שיא המהירות!";
        showFloatingText(levelMsg, centerBoardX, (boardEl.clientHeight || 470) / 2, "#0284c7");
    }
}

function startGame() {
    resetGameState();
    isGameRunning = true;
    document.getElementById("instructions-overlay").classList.add("hidden");
    document.getElementById("game-over-overlay").classList.add("hidden");

    spawnItem();
    updateSpawnTimer();
    difficultyTimerId = setInterval(handleTimeProgression, 1000);
    animationFrameId = requestAnimationFrame(gameLoop);
}

function stopGameLoops() {
    isGameRunning = false;
    if (spawnTimerId) {
        clearInterval(spawnTimerId);
        spawnTimerId = null;
    }
    if (difficultyTimerId) {
        clearInterval(difficultyTimerId);
        difficultyTimerId = null;
    }
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

function spawnItem() {
    if (!isGameRunning) return;

    const settings = DIFFICULTY_LEVELS[currentDifficulty];
    const isFox = Math.random() < settings.hazardChance;
    const itemData = isFox
        ? FOX_HAZARD
        : RABBIT_FOOD_POOL[Math.floor(Math.random() * RABBIT_FOOD_POOL.length)];

    const itemEl = document.createElement("div");
    itemEl.classList.add("falling-item");
    itemEl.textContent = itemData.emoji;

    const boardWidth = boardEl.clientWidth || 750;
    const maxLeft = Math.max(40, boardWidth - 45);
    const startX = Math.floor(Math.random() * maxLeft);
    itemEl.style.left = `${startX}px`;
    itemEl.style.top = "-45px";

    boardEl.appendChild(itemEl);

    fallingItems.push({
        element: itemEl,
        x: startX,
        y: -45,
        type: itemData.type,
        points: itemData.points
    });
}

function showFloatingText(text, x, y, color) {
    const floatEl = document.createElement("div");
    floatEl.classList.add("floating-text");
    floatEl.textContent = text;
    floatEl.style.left = `${x}px`;
    floatEl.style.top = `${y}px`;
    floatEl.style.color = color;
    boardEl.appendChild(floatEl);

    setTimeout(() => floatEl.remove(), 900);
}

function gameLoop() {
    if (!isGameRunning) return;

    const boardWidth = boardEl.clientWidth || 750;
    const rabbitWidth = rabbitEl.offsetWidth || 85;
    const rabbitSpeed = 9;
    const maxRabbitX = boardWidth - rabbitWidth;

    if (keysPressed.ArrowLeft) {
        rabbitX = Math.max(0, rabbitX - rabbitSpeed);
    }
    if (keysPressed.ArrowRight) {
        rabbitX = Math.min(maxRabbitX, rabbitX + rabbitSpeed);
    }
    rabbitEl.style.left = `${rabbitX}px`;

    const settings = DIFFICULTY_LEVELS[currentDifficulty];
    const rabbitRect = rabbitEl.getBoundingClientRect();
    const boardHeight = boardEl.clientHeight || 470;

    for (let i = fallingItems.length - 1; i >= 0; i--) {
        const item = fallingItems[i];
        item.y += settings.fallSpeed;
        item.element.style.top = `${item.y}px`;

        const itemRect = item.element.getBoundingClientRect();

        const isCaught =
            itemRect.bottom >= rabbitRect.top + 12 &&
            itemRect.top <= rabbitRect.bottom &&
            itemRect.right >= rabbitRect.left + 10 &&
            itemRect.left <= rabbitRect.right - 10;

        if (isCaught) {
            handleItemCaught(item);
            item.element.remove();
            fallingItems.splice(i, 1);
            if (!isGameRunning) return;
            continue;
        }

        if (item.y > boardHeight) {
            item.element.remove();
            fallingItems.splice(i, 1);

            if (item.type === "food") {
                handleFoodMissed(item);
                if (!isGameRunning) return;
            }
        }
    }

    if (isGameRunning) {
        animationFrameId = requestAnimationFrame(gameLoop);
    }
}

function handleFoodMissed(item) {
    missedFood++;
    playMissSound();
    showFloatingText("הוחמץ!", item.x, (boardEl.clientHeight || 470) - 40, "#ef4444");
    updateHUD();

    if (missedFood >= MAX_MISSED_FOOD) {
        handleGameOver(`החמצת ${MAX_MISSED_FOOD} פריטי אוכל!`);
    }
}

function handleItemCaught(item) {
    if (item.type === "hazard") {
        lives--;
        playBoomSound();
        showFloatingText("🦊 -1 לב", item.x, (boardEl.clientHeight || 470) - 100, "#dc2626");
        boardEl.classList.remove("shake");
        void boardEl.offsetWidth;
        boardEl.classList.add("shake");
        updateHUD();

        if (lives <= 0) {
            handleGameOver("נתפסת על ידי 3 שועלים!");
        }
    } else {
        score += item.points;
        playCatchSound(item.type === "bonus");
        showFloatingText(`+${item.points}`, item.x, (boardEl.clientHeight || 470) - 100, "#facc15");
        rabbitEl.classList.remove("catch-anim");
        void rabbitEl.offsetWidth;
        rabbitEl.classList.add("catch-anim");
        updateHUD();
    }
}

function handleGameOver(reasonText) {
    stopGameLoops();
    const previousBest = loadHighScore();
    const isNewRecord = score > previousBest && score > 0;

    if (typeof addActivity === "function") {
        addActivity({
            username: getActivePlayer(),
            game: "FruitCatcher",
            difficulty: DIFFICULTY_LEVELS[currentDifficulty].label,
            score: score,
            result: isNewRecord ? "New High Score" : "Finished"
        });
    }

    loadHighScore();

    document.getElementById("game-over-title").textContent = isNewRecord ? "שיא אישי חדש! 🏆" : "המשחק נגמר!";
    document.getElementById("game-over-message").textContent =
        `${reasonText} הגעת לרמה "${DIFFICULTY_LEVELS[currentDifficulty].label}" וצברת ${score} נקודות.`;
    document.getElementById("game-over-overlay").classList.remove("hidden");
}

let audioCtx = null;
function playCatchSound(isBonus) {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(isBonus ? 780 : 540, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.11);
    } catch {}
}

function playLevelUpSound() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08);
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.29);
    } catch {}
}

function playMissSound() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.16);
    } catch {}
}

function playBoomSound() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(140, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.26);
    } catch {}
}

function setupEventListeners() {
    document.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            keysPressed[e.key] = true;
        }
    });

    document.addEventListener("keyup", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            keysPressed[e.key] = false;
        }
    });

    boardEl.addEventListener("mousemove", (e) => {
        if (!isGameRunning) return;
        const rect = boardEl.getBoundingClientRect();
        const mouseX = e.clientX - rect.left - (rabbitEl.offsetWidth || 85) / 2;
        const maxRabbitX = (boardEl.clientWidth || 750) - (rabbitEl.offsetWidth || 85);
        rabbitX = Math.max(0, Math.min(maxRabbitX, mouseX));
    });

    document.getElementById("start-game-btn").addEventListener("click", startGame);
    document.getElementById("modal-restart-btn").addEventListener("click", startGame);
    document.getElementById("restart-game").addEventListener("click", startGame);

    document.getElementById("instructions-button").addEventListener("click", () => {
        stopGameLoops();
        document.getElementById("instructions-overlay").classList.remove("hidden");
    });
}

setupEventListeners();
resetGameState();