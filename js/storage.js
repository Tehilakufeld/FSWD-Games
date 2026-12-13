// Shared storage: users, session state, and game activity records.
const ACTIVITIES_KEY = "fswd2_activities";
const USERNAME_KEY = "fswd2_username";
const SESSION_USER_KEY = "fswd2_currentUser";
const SESSION_COOKIE_NAME = SESSION_USER_KEY;
const MAX_AGE_SECONDS= 1800;

// Local Storage helpers. Keys and values use JSON.
function loadFromStorage(key, fallback = []) {
    const data = localStorage.getItem(key);
    if (data) {
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error("Error parsing data from localStorage for key:", key, e);
        }
    }
    return fallback;
}

function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error("Error saving data to localStorage for key:", key, e);
    }
}

// Session cookie helpers. Default lifetime is 30 minutes.
function setSessionCookie(username, maxAgeSeconds = MAX_AGE_SECONDS) {
    document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(username)}; max-age=${maxAgeSeconds}; path=/; SameSite=Lax`;
    console.log(document.cookie);
}

function getSessionUsernameFromCookie() {
    const cookies = document.cookie ? document.cookie.split("; ") : [];
    for (let part of cookies) {
        const eqIndex = part.indexOf("=");
        if (eqIndex === -1) continue;
        if (part.slice(0, eqIndex) === SESSION_COOKIE_NAME) {
            const val = decodeURIComponent(part.slice(eqIndex + 1));
            return val && val.trim() !== "" ? val : null;
        }
    }
    return null;
}

function clearSessionCookie() {
    document.cookie = `${SESSION_COOKIE_NAME}=; max-age=0; path=/; SameSite=Lax`;
}

// User data structure: fullName, username, email, password, failedAttempts, lockUntil, createdAt.
function saveUsers(users) {
    saveToStorage("fswd2_users", users);
}

function getUsers() {
    return loadFromStorage("fswd2_users", []);
}

function getCurrentUser() {
    const username = getSessionUsername();
    if (!username) return null;
    return findUserByUsername(username);
}

function getCurrentUsername() {
    const user = getCurrentUser();
    return user ? user.username : "Guest";
}

function findUserByUsername(username) {
    const users = getUsers();
    return users.find(user => user.username === username);
}

// Session helpers: cookie is checked first, then localStorage is used as fallback.
function setSessionUsername(username) {
    if (typeof username !== "string" || username.trim() === "") {
        return;
    }
    const cleanUsername = username.trim();
    localStorage.setItem(SESSION_USER_KEY, cleanUsername);
    setSessionCookie(cleanUsername);
}

function getSessionUsername() {
    const cookieUser = getSessionUsernameFromCookie();
    if (cookieUser) {
        return cookieUser;
    }
    return localStorage.getItem(SESSION_USER_KEY) || null;
}

function clearSessionUsername() {
    clearSessionCookie();
    localStorage.removeItem(SESSION_USER_KEY);
}

// Activity data structure: username, game, difficulty/details, score, result, date.
function addActivity(activity) {
    let newActivity = {
        ...activity,
        username: activity.username ?? getCurrentUsername(),
        date: activity.date ?? new Date().toISOString()
    };
    let activities = loadFromStorage(ACTIVITIES_KEY, []);
    activities.push(newActivity);
    saveToStorage(ACTIVITIES_KEY, activities);
}