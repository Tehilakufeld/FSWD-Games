// Authentication logic: login, registration, validation, and account lockout.
const HUB_URL = "html/hub.html";
const MAX_FAILED_ATTEMPTS = 3;
const LOCK_DURATION_MS = 60 * 1000; // 1 minute
const loginFeedback = document.getElementById("login-feedback");
const registerFeedback = document.getElementById("register-feedback");

// Updates the visible feedback element for an authentication form.
function showFeedback(el, message) {
    el.textContent = message;
    el.classList.remove("hidden");
}

function hideFeedback(el) {
     el.textContent = "";
    el.classList.add("hidden");
}

// Switches between the login and registration forms.
function toggleForms() {
   let authForms = document.getElementsByClassName("auth-form");
   for (let i = 0; i < authForms.length; i++) {
       authForms[i].classList.toggle("hidden");
   }
   let subtitle=document.getElementsByClassName("auth-subtitle");
   for (let i = 0; i < subtitle.length; i++) {
       subtitle[i].classList.toggle("hidden");
   }
}

// Validates login, account lockout, password, and starts the user session.
function handleLoginSubmit(event) {
    event.preventDefault();
    hideFeedback(loginFeedback);

    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;

    if (!username || !password) {
        showFeedback(loginFeedback, "נא למלא שם משתמש וסיסמה.");
        return;
    }

    const users = getUsers();
    const userIndex = users.findIndex((u) => u.username.toLowerCase() === username.toLowerCase());

    if (userIndex === -1) {
        showFeedback(loginFeedback, "שם המשתמש אינו קיים במערכת. אפשר להירשם כמשתמש חדש.");
        return;
    }

    const user = users[userIndex];
    const now = Date.now();

    if (user.lockUntil && user.lockUntil > now) {
        const remainingSec = Math.ceil((user.lockUntil - now) / 1000);
        showFeedback(loginFeedback, `החשבון חסום זמנית עקב ניסיונות שגויים. נסי שוב בעוד ${remainingSec} שניות.`);
        return;
    }

    // אם תקופת החסימה כבר עברה, מאפסים אותה לפני בדיקת הסיסמה
    if (user.lockUntil && user.lockUntil <= now) {
        user.lockUntil = null;
        user.failedAttempts = 0;
    }

    if (user.password !== password) {
        user.failedAttempts = (user.failedAttempts || 0) + 1;

        if (user.failedAttempts >= MAX_FAILED_ATTEMPTS) {
            user.lockUntil = now + LOCK_DURATION_MS;
            user.failedAttempts = 0;
            saveUsers(users);
            showFeedback(loginFeedback, "הגעת למספר הניסיונות השגויים המרבי. החשבון נחסם לדקה.");
            return;
        }

        const attemptsLeft = MAX_FAILED_ATTEMPTS - user.failedAttempts;
        saveUsers(users);
        showFeedback(loginFeedback, `סיסמה שגויה. נותרו עוד ${attemptsLeft} ניסיונות.`);
        return;
    }

    user.failedAttempts = 0;
    user.lockUntil = null;
    saveUsers(users);
    setSessionUsername(user.username);
    window.location.href = HUB_URL;
}

// Validates registration fields and creates a new user record.
function handleRegisterSubmit(event) {
    event.preventDefault();
    hideFeedback(registerFeedback);

    const fullName = document.getElementById("reg-fullname").value.trim();
    const username = document.getElementById("reg-username").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirmPassword = document.getElementById("reg-confirm").value;

    if (!fullName || !username || !email || !password || !confirmPassword) {
        showFeedback(registerFeedback, "נא למלא את כל שדות ההרשמה.");
        return;
    }

    if (username.length < 3) {
        showFeedback(registerFeedback, "שם המשתמש חייב להכיל לפחות 3 תווים.");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        showFeedback(registerFeedback, "כתובת האימייל אינה תקינה.");
        return;
    }

    if (password.length < 6) {
        showFeedback(registerFeedback, "הסיסמה חייבת להכיל לפחות 6 תווים.");
        return;
    }

    if (password !== confirmPassword) {
        showFeedback(registerFeedback, "הסיסמאות אינן תואמות.");
        return;
    }

    if (findUserByUsername(username)) {
        showFeedback(registerFeedback, "שם המשתמש כבר תפוס. בחרי שם משתמש אחר.");
        return;
    }

    const users = getUsers();
    const newUser = {
        fullName,
        username,
        email,
        password,
        failedAttempts: 0,
        lockUntil: null,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setSessionUsername(newUser.username);
    window.location.href = HUB_URL;
}

// Connects authentication form events.
function handleEvents() {
    document.getElementById("show-register-btn").addEventListener("click",toggleForms);
    document.getElementById("show-login-btn").addEventListener("click",toggleForms);
    document.getElementById("login-form").addEventListener("submit", handleLoginSubmit);
    document.getElementById("register-form").addEventListener("submit", handleRegisterSubmit);
    let inputs= document.querySelectorAll(".auth-form input");
    for (let i = 0; i < inputs.length; i++) {
        inputs[i].addEventListener("click", () => {
            hideFeedback(loginFeedback);
            hideFeedback(registerFeedback);
        });
    }
}


// Redirects an active session or initializes the authentication page.
function init() {
    if (getCurrentUser()) {
        window.location.href = HUB_URL;
        return;
    }
    handleEvents();

}
init();