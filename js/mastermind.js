const COLORS_KIT = ["red", "green", "blue", "yellow", "purple", "orange"];
let currAttempts = 0;
let code;
let guessHistory = [];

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
        slots[i].style.backgroundColor = "";
    }
}

function chooseColor(event) {
    let selectedColor = event.target.getAttribute("data-color");
    let slots = document.getElementsByClassName("slot");
    for (let i = 0; i < slots.length; i++) {
        if (!slots[i].getAttribute("data-color")) {
            slots[i].setAttribute("data-color", selectedColor);
            slots[i].style.backgroundColor = selectedColor;
            break;
        }
    }
}
function returnColorToBank(event) {
    let slot = event.target;
    let color = slot.getAttribute("data-color");
    if (color) {
        slot.removeAttribute("data-color");
        slot.style.backgroundColor = "";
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
        console.log("Slot ", i, " color: ", slots[i].getAttribute("data-color"));
        guess[i] = slots[i].getAttribute("data-color");
    }
    console.log("Guess submitted: ", guess);
    let { correctPosition, correctColor, gameWon } = checkGuess([...guess]);
    clearGuess();

    // guessHistory.push({ guess, correctPosition, correctColor});
    updateGuessHistory(guess, correctPosition, correctColor);
    if (gameWon || currAttempts === 10) {
        handleGameOver(gameWon);
    }
    console.log(`Correct Position: ${correctPosition}, Correct Color: ${correctColor}`);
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
    console.log("Guess: ", guess, " Correct Position: ", correctPosition, " Correct Color: ", correctColor);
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

    addActivity({
        game: "Mastermind",
        result: gameWon ? "Win" : "Lose",
        attempts: currAttempts
    });
    document.getElementById("game-over-overlay").classList.remove("hidden");
}
function handleEvents() {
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
    document.getElementById("modal-close-btn").addEventListener("click", () => {
        window.location.href = "../html/hub.html";
    });
}


function init() {
    console.log("init");
    code = generateRandomCode();
    currAttempts = 0;
    guessHistory = [];
    restartHistory();
}

handleEvents();
init(); 