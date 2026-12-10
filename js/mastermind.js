const COLORS_KIT = ["red", "green", "blue", "yellow", "purple", "orange"];
let currAttempts = 0;
let code;

function generateRandomCode() {
    let code = [];
    for (let i = 0; i < 4; i++) {
        let randomColor = COLORS_KIT[Math.floor(Math.random() * COLORS_KIT.length)];
        code.push(randomColor);
    }
    return code;
}

function clearGuess() {
    let slots = document.getElementsByClassName("slot");
    for (let i = 0; i < slots.length; i++) {
        slots[i].removeAttribute("data-color");
        slots[i].classList.remove("selected");
    }
    playClearSound();
}

function chooseColor(event) {
    let selectedColor = event.target.getAttribute("data-color");
    let slots = document.getElementsByClassName("slot");
    for (let i = 0; i < slots.length; i++) {
        if (!slots[i].getAttribute("data-color")) {
            slots[i].setAttribute("data-color", selectedColor);
            slots[i].classList.add("selected");
            break;
        }
    }
    playSelectSound();
}
function returnColorToBank(event) {
    let slot = event.target;
    let color = slot.getAttribute("data-color");
    if (color) {
        slot.removeAttribute("data-color");
        slot.classList.remove("selected");
    }
}

function submitGuess() {
    console.log("submitGuess called");
    if (currAttempts === 10) {
        alert("המשחק נגמר!");
        return;
    }
    let guess = [];
    let slots = document.getElementsByClassName("slot");
    for (let i = 0; i < slots.length; i++) {
        if (!slots[i].getAttribute("data-color")) {
            alert("הניחוש שלך חייב להכיל 4 צבעים");
            return;
        }
        guess[i] = slots[i].getAttribute("data-color");
        slots[i].classList.remove("selected");
    }
    let { correctPosition, correctColor, gameWon } = checkGuess([...guess]);
    clearGuess();
    playSubmitSound();
    updateGuessHistory(guess, correctPosition, correctColor);

    if (gameWon || currAttempts === 10) {
        handleGameOver(gameWon);
    }
}


function checkGuess(guess) {
    console.log("checkGuess called");
    console.log("Current code: ", code);
    currAttempts++;
    let correctPosition = 0;
    let correctColor = 0;
    let codeCopy = [...code]; // Create a copy of the code to manipulate
    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === codeCopy[i]) {
            correctPosition++;
            guess[i] = null; // Mark as counted
            codeCopy[i] = null; // Mark as counted
        }
    }
    for (let i = 0; i < guess.length; i++) {
        if (guess[i] !== null && codeCopy.includes(guess[i])) {
            correctColor++;
            codeCopy[codeCopy.indexOf(guess[i])] = null; // Mark as counted
        }
    }
    console.log(`Correct Position: ${correctPosition}, Correct Color: ${correctColor}`);
    if (correctPosition === 4) {
        return { correctPosition, correctColor, gameWon: true };
    }
    return { correctPosition, correctColor, gameWon: false };
}

function updateGuessHistory(guess, correctPosition, correctColor) {
    console.log("updateGuessHistory called");
    let historyContainer = document.getElementById("history");
    let guessElement = document.createElement("div");
    guessElement.classList.add("history-row");
    addHistoryBall(guessElement, guess);
    addHistoryPeg(guessElement, correctPosition, correctColor);
    historyContainer.appendChild(guessElement);
}

function addHistoryBall(parent, guess) {
    let historyBalls = document.createElement("div");
    historyBalls.classList.add("history-balls");
    for (let i = 0; i < guess.length; i++) {
        let historyBall = document.createElement("div");
        historyBall.classList.add("history-ball");
        historyBall.setAttribute("data-color", guess[i]);
        historyBalls.appendChild(historyBall);
    }
    parent.appendChild(historyBalls);
}

function addHistoryPeg(parent, correctPosition, correctColor) {
    let feedbackPegs = document.createElement("div");
    feedbackPegs.classList.add("feedback-pegs");
    for (let i = 0; i < 4; i++) {
        let peg = document.createElement("div");
        peg.classList.add("peg");
        if (correctPosition > 0) {
            peg.classList.add("black");
            correctPosition--;
        }
        else if (correctColor > 0) {
            peg.classList.add("white");
            correctColor--;
        }
        feedbackPegs.appendChild(peg);
    }
    parent.appendChild(feedbackPegs);
}

function restartHistory() {
    let historyContainer = document.getElementById("history");
    historyContainer.innerHTML = "";
}

function handleGameOver(gameWon) {
    succsessMassage = "ניחשת את הקוד!";
    failMassage = "לא הצלחת לנחש את הקוד. הקוד היה: " + code.join(", ");
    document.getElementById("game-over-title").textContent = gameWon ? "כל הכבוד!" : "המשחק נגמר!";
    document.getElementById("game-over-message").textContent = gameWon ? succsessMassage : failMassage;
    gameWon ? playWinSound() : playLoseSound();
    addActivity({
        game: "Mastermind",
        result: gameWon ? "Win" : "Lose",
        attempts: currAttempts
    });
    document.getElementById("game-over-overlay").classList.remove("hidden");
}
function handleEvents() {
    document.getElementById("instructions-button").addEventListener("click", () => {
        document.getElementById("instructions-overlay").classList.remove("hidden");
    });
    document.getElementById("instructions-close-btn").addEventListener("click", () => {
        document.getElementById("instructions-overlay").classList.add("hidden");
    });
    document.getElementById("submit-guess").addEventListener("click", submitGuess);
    document.addEventListener("keydown", function (event) {
        if (event.code === "Space" && !event.repeat) {
            event.preventDefault();
            submitGuess();
        }
    });
    document.getElementById("clear-guess").addEventListener("click", clearGuess);
    document.getElementById("restart-game").addEventListener("click", () => {
        init();
    });
    let colorBtns = document.getElementsByClassName("color-btn");
    for (let i = 0; i < colorBtns.length; i++) {
        colorBtns[i].addEventListener("click", chooseColor);
    }
    let slots = document.getElementsByClassName("slot");
    for (let i = 0; i < slots.length; i++) {
        slots[i].addEventListener("click", returnColorToBank);
    }
    document.getElementById("modal-restart-btn").addEventListener("click", () => {
        init();
        document.getElementById("game-over-overlay").classList.add("hidden");
    });
}


function init() {
    console.log("init");
    code = generateRandomCode();
    currAttempts = 0;
    restartHistory();
    clearGuess();
}


let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
            audioCtx = new AudioContextClass();
        }
    }
    if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => { });
    }
    return audioCtx;
}

function playTone(freq, duration = 0.08, type = "sine", volume = 0.08, delay = 0) {
    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const startTime = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
    } catch {
    }
}

function playSelectSound() {
    playTone(520, 0.06, "sine", 0.06);
}

function playClearSound() {
    playTone(340, 0.07, "triangle", 0.05);
}

function playSubmitSound() {
    playTone(440, 0.07, "triangle", 0.07, 0);
    playTone(587, 0.08, "triangle", 0.07, 0.06);
}

function playWinSound() {
    playTone(523.25, 0.11, "triangle", 0.08, 0);
    playTone(659.25, 0.11, "triangle", 0.08, 0.1);
    playTone(783.99, 0.18, "triangle", 0.09, 0.2);
}

function playLoseSound() {
    playTone(330, 0.14, "sawtooth", 0.05, 0);
    playTone(246.94, 0.2, "sawtooth", 0.05, 0.12);
}


handleEvents();
init();
document.getElementById("instructions-overlay").classList.remove("hidden");