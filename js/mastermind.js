// Mastermind game logic: secret code, guesses, feedback, scoring, and history.
const COLORS_KIT = ["red", "green", "blue", "yellow", "purple", "orange"];
const MAX_ATTEPMTS = 10;
// Runtime state: attempt count, secret code, and guess slots.
let currAttempts = 0;
let code;
const slots = document.getElementsByClassName("slot");

// Creates a four-color random secret code.
function generateRandomCode() {
    let code = [];
    for (let i = 0; i < 4; i++) {
        let randomColor = COLORS_KIT[Math.floor(Math.random() * COLORS_KIT.length)];
        code.push(randomColor);
    }
    return code;
}

// Removes every color from the current guess.
function clearGuess() {
    for (let i = 0; i < slots.length; i++) {
        slots[i].removeAttribute("data-color");
        slots[i].classList.remove("selected");
    }
    playClearSound();
}

// Places the selected color in the next empty slot.
function chooseColor(event) {
    let selectedColor = event.target.getAttribute("data-color");
    for (let i = 0; i < slots.length; i++) {
        if (!slots[i].getAttribute("data-color")) {
            slots[i].setAttribute("data-color", selectedColor);
            slots[i].classList.add("selected");
            break;
        }
    }
    playSelectSound();
}
// Removes a color from a guess slot.
function returnColorToBank(event) {
    let slot = event.target;
    let color = slot.getAttribute("data-color");
    if (color) {
        slot.removeAttribute("data-color");
        slot.classList.remove("selected");
    }
}

// Checks a complete guess and ends the game when needed.
function submitGuess() {
    let guess = [];

    for (let i = 0; i < slots.length; i++) {
        if (!slots[i].getAttribute("data-color")) {
            return;
        }
        guess[i] = slots[i].getAttribute("data-color");
        slots[i].classList.remove("selected");
    }
    let { correctPosition, correctColor, gameWon } = checkGuess([...guess]);
    clearGuess();
    playSubmitSound();
    updateGuessHistory(guess, correctPosition, correctColor);

    if (gameWon || currAttempts === MAX_ATTEPMTS) {
        handleGameOver(gameWon);
    }
}


// Counts exact matches and misplaced matching colors.
function checkGuess(guess) {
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
    if (correctPosition === 4) {
        return { correctPosition, correctColor, gameWon: true };
    }
    return { correctPosition, correctColor, gameWon: false };
}

// Adds a guess and its feedback pegs to the history.
function updateGuessHistory(guess, correctPosition, correctColor) {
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

// Clears all displayed guess history.
function restartHistory() {
    let historyContainer = document.getElementById("history");
    historyContainer.innerHTML = "";
}

// Displays the win/loss result and saves the activity.
function handleGameOver(gameWon) {
    succsessMassage = "ניחשת את הקוד!";
    failMassage = "לא הצלחת לנחש את הקוד. הקוד היה:";
    document.getElementById("game-over-title").textContent = gameWon ? "כל הכבוד!" : "המשחק נגמר!";
    document.getElementById("game-over-message").textContent = gameWon ? succsessMassage : failMassage;
    if (!gameWon) {
        let resultSlots = document.getElementsByClassName("slot-result");
        for (let i = 0; i < 4; i++) {
            resultSlots[i].setAttribute("data-color", code[i]);
        }
        document.getElementById("result-code").classList.remove("hidden");
    }
    else {
        const resultSlots = document.getElementsByClassName("slot-result");
        for (let i = 0; i < resultSlots.length; i++) {
            resultSlots[i].removeAttribute("data-color");
        }
        document.getElementById("result-code").classList.add("hidden");
    }
    gameWon ? playWinSound() : playLoseSound();
    const calculatedScore = gameWon ? (11 - currAttempts) * 10 : 0;
    addActivity({
        game: "Mastermind",
        details: `${currAttempts} נסיונות`,
        score: calculatedScore,
        result: gameWon ? "ניצחון" : "הפסד"
    });

    document.getElementById("game-over-overlay").classList.remove("hidden");
}
// Connects controls, buttons, and keyboard events.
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
        startGame();
    });
    let colorBtns = document.getElementsByClassName("color-btn");
    for (let i = 0; i < colorBtns.length; i++) {
        colorBtns[i].addEventListener("click", chooseColor);
    }
    for (let i = 0; i < slots.length; i++) {
        slots[i].addEventListener("click", returnColorToBank);
    }
    document.getElementById("modal-restart-btn").addEventListener("click", () => {
        startGame();
        document.getElementById("game-over-overlay").classList.add("hidden");
    });
}


// Generates a secret code and resets a new round.
function startGame() {
    console.log("startGame");
    code = generateRandomCode();
    console.log("Current code: ", code);
    currAttempts = 0;
    restartHistory();
    clearGuess();
}


// Initializes controls and opens the instructions for a new page load.
function init() {
    handleEvents();
    startGame();
    document.getElementById("instructions-overlay").classList.remove("hidden");
}

init();