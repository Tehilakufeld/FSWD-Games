const GAMES = [
  {
    id: "catch-balls",
    title: "תפיסת כדורים",
    desc: "משחק תנועה ורמות קושי — תפיסת כדורים לקערה.",
    status: "active",
    url: "game1.html"
  },
  {
    id: "bulls-cows",
    title: "בול פגיעה",
    desc: "משחק לוגיקה עם היסטוריה וחיוויים משתנים.",
    status: "active",
    url: "../html/mastermind.html"
  },
  { id: "dev-1", title: "מבוך סמלים", desc: "ניווט בין חדרים לפי חוקים.", status: "dev" },
  { id: "dev-2", title: "אורות כבים", desc: "פאזל החלפת מצבים על לוח.", status: "dev" },
  { id: "dev-3", title: "רצף צבעים", desc: "אתגר זיכרון ותגובה לפי שלבים.", status: "dev" },
  { id: "dev-4", title: "פאזל הזזה", desc: "סידור אריחים למצב יעד.", status: "dev" },
  { id: "dev-5", title: "מירוץ מהירות", desc: "תגובה מהירה בפרקי זמן משתנים.", status: "dev" },
  { id: "dev-6", title: "סודוקו מיני", desc: "השלמת לוח היגיון קטן.", status: "dev" },
  { id: "dev-7", title: "התאמת זוגות", desc: "איתור זוגות במספר מהלכים מוגבל.", status: "dev" },
  { id: "dev-8", title: "מנעול קומבינציה", desc: "פיצוח צירופים לפי רמזים.", status: "dev" }
];

function renderUserBadge() {
  const badge = document.getElementById("currentUserBadge");
  const currentUser = localStorage.getItem("fswd2_currentUser");
  badge.textContent = currentUser ? `משתמש: ${currentUser}` : "משתמש: אורח";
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

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("fswd2_currentUser");
  window.location.href = "index.html";
});

renderUserBadge();
renderGamesGrid();