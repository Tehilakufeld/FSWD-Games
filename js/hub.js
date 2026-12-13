/**
 * עמוד היישומים (Hub):
 * מציג את רשת המשחקים, מזהה את המשתמש המחובר מה-Cookie/Storage,
 * ומציג סטטיסטיקות אישיות וטבלת פעילויות עבר של המשתמש ושל אחרים.
 */

const GAMES = [
  {
    id: "fruit-catcher",
    title: "תפיסת פירות",
    desc: "משחק תנועה ורמות קושי — תפיסת פירות לסל והתחמקות מפצצות.",
    status: "active",
    url: "fruit-catcher.html"
  },
  {
    id: "bulls-cows",
    title: "בול פגיעה",
    desc: "משחק לוגיקה עם היסטוריה וחיוויים משתנים.",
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

// מיפוי שמות משחקים לתצוגה ידידותית בעברית בטבלה
const GAME_DISPLAY_NAMES = {
  FruitCatcher: "תפיסת פירות 🧺",
  Mastermind: "בול פגיעה 🎯",
  BullsAndCows: "בול פגיעה 🎯"
};

let currentFilter = "all"; // "all" | "mine"

/**
 * מחזיר את שם המשתמש המחובר (בודק תחילה ב-Cookie דרך storage.js ולאחר מכן ב-localStorage)
 */
function getActiveUsername() {
  if (typeof getCurrentUsername === "function") {
    const cookieUser = getCurrentUsername();
    if (cookieUser && cookieUser !== "Guest") {
      return cookieUser;
    }
  }
  const lsUser = localStorage.getItem("fswd2_currentUser");
  return lsUser && lsUser.trim() !== "" ? lsUser : "אורח";
}

function renderUserBadge() {
  const badge = document.getElementById("currentUserBadge");
  const username = getActiveUsername();
  badge.textContent = `משתמש: ${username}`;
}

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
    btn.textContent = isActive ? "הפעל משחק" : "עדיין בפיתוח";

    if (isActive && game.url) {
      btn.addEventListener("click", () => {
        window.location.href = game.url;
      });
    }

    tile.append(top, desc, btn);
    grid.appendChild(tile);
  });
}

/**
 * מעצב מחרוזת תאריך ISO לתצוגה ברורה בעברית
 */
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

/**
 * מציג את נתוני הסיכום של המשתמש הנוכחי ואת טבלת הפעילויות (שלו ושל אחרים)
 */
function renderActivitiesSection() {
  const tableBody = document.getElementById("activitiesTableBody");
  const allActivities = typeof loadFromStorage === "function"
    ? loadFromStorage(ACTIVITIES_KEY, [])
    : [];

  const activeUser = getActiveUsername();

  // חישוב סטטיסטיקות למשתמש המחובר
  const myActivities = allActivities.filter(
    (act) => act.username && act.username.toLowerCase() === activeUser.toLowerCase()
  );

  const myScores = myActivities
    .map((act) => Number(act.score))
    .filter((num) => !Number.isNaN(num));

  document.getElementById("myGamesCount").textContent = myActivities.length;
  document.getElementById("myBestScore").textContent = myScores.length > 0 ? Math.max(...myScores) : 0;
  document.getElementById("myTotalScore").textContent = myScores.reduce((sum, val) => sum + val, 0);

  // סינון התצוגה לפי הכפתור הנבחר והצגה מהחדש לישן
  const visibleActivities = (currentFilter === "mine" ? myActivities : allActivities)
    .slice()
    .reverse();

  tableBody.innerHTML = "";

  if (visibleActivities.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 6;
    emptyCell.className = "empty-row";
    emptyCell.textContent = currentFilter === "mine"
      ? "עדיין לא נרשמו לך משחקים. שחקי באחד המשחקים למעלה כדי לראות כאן את התוצאות!"
      : "עדיין לא נרשמו פעילויות במערכת.";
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
    userCell.textContent = isCurrentUser ? `${act.username} (אני)` : (act.username || "אורח");

    const gameCell = document.createElement("td");
    gameCell.textContent = GAME_DISPLAY_NAMES[act.game] || act.game || "-";

    const detailsCell = document.createElement("td");
    detailsCell.textContent = act.difficulty || act.details || "-";

    const scoreCell = document.createElement("td");
    scoreCell.textContent = typeof act.score === "number" ? act.score : (act.score || 0);

    const resultCell = document.createElement("td");
    resultCell.textContent = act.result || "הושלם";

    const dateCell = document.createElement("td");
    dateCell.textContent = formatActivityDate(act.date);

    row.append(userCell, gameCell, detailsCell, scoreCell, resultCell, dateCell);
    tableBody.appendChild(row);
  });
}

// אירועי סינון הטבלה והתנתקות
document.getElementById("filterAllBtn").addEventListener("click", () => {
  currentFilter = "all";
  document.getElementById("filterAllBtn").classList.add("active");
  document.getElementById("filterMineBtn").classList.remove("active");
  renderActivitiesSection();
});

document.getElementById("filterMineBtn").addEventListener("click", () => {
  currentFilter = "mine";
  document.getElementById("filterMineBtn").classList.add("active");
  document.getElementById("filterAllBtn").classList.remove("active");
  renderActivitiesSection();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  if (typeof clearSessionCookie === "function") {
    clearSessionCookie();
  }
  localStorage.removeItem("fswd2_currentUser");
  window.location.href = "../index.html";
});

// אתחול העמוד
renderUserBadge();
renderGamesGrid();
renderActivitiesSection();