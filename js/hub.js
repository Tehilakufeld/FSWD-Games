// Lobby logic: game cards, filters, personal statistics, and activity table.
/**
 * עמוד היישומים (Hub):
 * מציג את רשת המשחקים, מזהה את המשתמש המחובר מ-storage.js,
 * ומציג סטטיסטיקות אישיות וטבלת פעילויות עבר של המשתמש ושל אחרים.
 */

const GAMES = [
  {
    id: "fruit-catcher",
    title: "ארוחת גזר",
    desc: "אני רעב! עזרו לי לתפוס כמה שיותר גזרים טעימים ולהתחמק מהשועלים שבדרך.",
    status: "active",
    url: "fruit-catcher.html"
  },
  {
    id: "bulls-cows",
    title: "בול פגיעה",
    desc: "צריך לפצח קוד סודי כדי להמשיך הלאה — בואו נחשוב יחד ונשתמש ברמזים.",
    status: "active",
    url: "mastermind.html"
  },
  { id: "dev-1", title: "מבוך סמלים", desc: "ניווט בין חדרים לפי חוקים.", status: "dev" },
  { id: "dev-2", title: "אורות כבים", desc: "פאזל החלפת מצבים על לוח.", status: "dev" },
  { id: "dev-3", title: "רצף צבעים", desc: "אתגר זיכרון ותגובה לפי שלבים.", status: "dev" },
  { id: "dev-4", title: "פאזל הזזה", desc: "סידור אריחים למצב יעד.", status: "dev" },
  { id: "dev-5", title: "מירוץ מהירות", desc: "תגובה מהירה בפרקי זמן משתנים.", status: "dev" },
  { id: "dev-6", title: "סודוקו מיני", desc: "השלמת לוח היגיון קטן.", status: "dev" },
  { id: "dev-7", title: "התאמת זוגות", desc: "איתור זוגות במספר מהלכים מוגבל.", status: "dev" },
  { id: "dev-8", title: "מנעול קומבינציה", desc: "פיצוח צירופים לפי רמזים.", status: "dev" },
  { id: "dev-9", title: "מגדלי האנוי", desc: "העברת טבעות בין עמודים לפי חוקי גודל.", status: "dev" },
  { id: "dev-10", title: "מרוץ הארנב", desc: "קפיצה מעל מכשולים ואיסוף גזרים בדרך הביתה.", status: "dev" }
];

const GAME_DISPLAY_NAMES = {
  FruitCatcher: "תפיסת אוכל לארנב",
  Mastermind: "בול פגיעה",
  BullsAndCows: "בול פגיעה"
};

let currentPlayerFilter = "all"; // "all" | "mine"
let currentGameFilter = "all";   // "all" | "FruitCatcher" | "Mastermind"

// Returns the active username or "Guest".
function getActiveUsername() {
  if (typeof getCurrentUsername === "function") {
    const storedUser = getCurrentUsername();
    if (storedUser && storedUser !== "Guest") {
      return storedUser;
    }
  }
  return "אורח";
}

// Renders the active-user badge.
function renderUserBadge() {
  const badge = document.getElementById("currentUserBadge");
  badge.textContent = `משתמש: ${getActiveUsername()}`;
}

// Renders active and development game cards.
function renderGamesGrid() {
  const grid = document.getElementById("gamesGrid");
  grid.innerHTML = "";

  GAMES.forEach((game) => {
    const isActive = game.status === "active";

    const tile = document.createElement("article");
    tile.className = `game-tile ${isActive ? "active-game" : "in-dev"}`;

    const top = document.createElement("div");
    top.className = "tile-top";

    const title = document.createElement("h2");
    title.className = "tile-title";
    title.textContent = game.title;

    const badge = document.createElement("span");
    badge.className = `tile-status ${isActive ? "status-ready" : "status-dev"}`;
    badge.textContent = isActive ? "פעיל" : "עדיין בפיתוח";

    top.append(title, badge);

    const desc = document.createElement("p");
    desc.className = "tile-desc";
    desc.textContent = game.desc;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tile-action ${isActive ? "btn-play" : "btn-disabled"}`;
    btn.disabled = !isActive;
    btn.textContent = isActive ? "בואו נשחק!" : "עדיין בפיתוח";

    if (isActive && game.url) {
      btn.addEventListener("click", () => {
        window.location.href = game.url;
      });
    }

    tile.append(top, desc, btn);
    grid.appendChild(tile);
  });
}

// Formats a stored activity date for the Hebrew table.
function formatActivityDate(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("he-IL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// Formats difficulty, attempts, or custom activity details.
function formatActivityDetails(act) {
  if (act.details) return act.details;
  if (act.difficulty) return `רמה: ${act.difficulty}`;
  if (typeof act.attempts === "number") return `${act.attempts} ניסיונות`;
  return "-";
}

// Converts stored result values into badge text and style.
function normalizeResultText(result) {
  if (!result) return { text: "הושלם", type: "neutral" };
  const val = String(result).toLowerCase();
  if (val === "win" || val === "ניצחון") {
    return { text: "ניצחון", type: "win" };
  }
  if (val === "lose" || val === "הפסד" || val === "פסילה") {
    return { text: result === "פסילה" ? "פסילה" : "הפסד", type: "lose" };
  }
  return { text: result, type: "neutral" };
}

// Applies player/game filters and renders statistics and activity rows.
function renderActivitiesSection() {
  const tableBody = document.getElementById("activitiesTableBody");
  const rawActivities = typeof loadFromStorage === "function"
    ? loadFromStorage(ACTIVITIES_KEY, [])
    : [];

  // מיון כרונולוגי מהחדש לישן
  const sortedActivities = rawActivities.slice().sort((a, b) => {
    const timeA = a.date ? new Date(a.date).getTime() : 0;
    const timeB = b.date ? new Date(b.date).getTime() : 0;
    return timeB - timeA;
  });

  const activeUser = getActiveUsername();

  // סטטיסטיקות אישיות למשתמש הנוכחי
  const myActivities = sortedActivities.filter(
    (act) => act.username && act.username.toLowerCase() === activeUser.toLowerCase()
  );

  const myScores = myActivities
    .map((act) => Number(act.score))
    .filter((num) => !Number.isNaN(num));

  const myWins = myActivities.filter((act) => {
    const res = String(act.result || "").toLowerCase();
    return res === "win" || res === "ניצחון" || (act.game === "FruitCatcher" && Number(act.score) > 0);
  });

  document.getElementById("myGamesCount").textContent = myActivities.length;
  document.getElementById("myBestScore").textContent = myScores.length > 0 ? Math.max(...myScores) : 0;
  document.getElementById("myTotalScore").textContent = myScores.reduce((sum, val) => sum + val, 0);
  document.getElementById("myWinsCount").textContent = myWins.length;

  // סינון משולב לפי שחקן ולפי משחק
  const visibleActivities = sortedActivities.filter((act) => {
    const matchesUser = currentPlayerFilter === "all" ||
      (act.username && act.username.toLowerCase() === activeUser.toLowerCase());

    const matchesGame = currentGameFilter === "all" ||
      act.game === currentGameFilter ||
      (currentGameFilter === "Mastermind" && act.game === "BullsAndCows");

    return matchesUser && matchesGame;
  });

  tableBody.innerHTML = "";

  if (visibleActivities.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 6;
    emptyCell.className = "empty-row";
    emptyCell.textContent = "לא שיחקת עדיין. אתה יכול לרווווווווץ לשם עכשיו";
    emptyRow.appendChild(emptyCell);
    tableBody.appendChild(emptyRow);
    return;
  }

  visibleActivities.forEach((act) => {
    const row = document.createElement("tr");
    const isCurrentUser = act.username && act.username.toLowerCase() === activeUser.toLowerCase();
    if (isCurrentUser) {
      row.classList.add("current-user-row");
    }

    const userCell = document.createElement("td");
    userCell.textContent = act.username || "אורח";
    if (isCurrentUser) {
      const meTag = document.createElement("span");
      meTag.className = "me-badge";
      meTag.textContent = "אני";
      userCell.appendChild(meTag);
    }

    const gameCell = document.createElement("td");
    gameCell.textContent = GAME_DISPLAY_NAMES[act.game] || act.game || "-";

    const detailsCell = document.createElement("td");
    detailsCell.textContent = formatActivityDetails(act);

    const scoreCell = document.createElement("td");
    scoreCell.className = "score-cell";
    scoreCell.textContent = typeof act.score === "number" ? act.score : (act.score ?? "-");

    const resultCell = document.createElement("td");
    const normalizedResult = normalizeResultText(act.result);
    const resultBadge = document.createElement("span");
    resultBadge.className = `result-badge result-${normalizedResult.type}`;
    resultBadge.textContent = normalizedResult.text;
    resultCell.appendChild(resultBadge);

    const dateCell = document.createElement("td");
    dateCell.className = "date-cell";
    dateCell.textContent = formatActivityDate(act.date);

    row.append(userCell, gameCell, detailsCell, scoreCell, resultCell, dateCell);
    tableBody.appendChild(row);
  });
}

// אירועי סינון והתנתקות
document.getElementById("filterAllBtn").addEventListener("click", () => {
  currentPlayerFilter = "all";
  document.getElementById("filterAllBtn").classList.add("active");
  document.getElementById("filterMineBtn").classList.remove("active");
  renderActivitiesSection();
});

document.getElementById("filterMineBtn").addEventListener("click", () => {
  currentPlayerFilter = "mine";
  document.getElementById("filterMineBtn").classList.add("active");
  document.getElementById("filterAllBtn").classList.remove("active");
  renderActivitiesSection();
});

document.getElementById("gameFilterSelect").addEventListener("change", (e) => {
  currentGameFilter = e.target.value;
  renderActivitiesSection();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  if (typeof clearSessionUsername === "function") {
    clearSessionUsername();
  }
  window.location.href = "../index.html";
});

// אתחול העמוד
renderUserBadge();
renderGamesGrid();
renderActivitiesSection();