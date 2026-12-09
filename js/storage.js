const ACTIVITIES_KEY = "fswd2_activities"
const USERNAME_KEY = "fswd2_username"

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

function getCurrentUsername() {
    return loadFromStorage(USERNAME_KEY, "guest");
}
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error("Error saving data to localStorage for key:", key, e);
    }
}

function addActivity(activity) {
    let newActivity = {
        ...activity,
        username: activity.username ?? getCurrentUsername(),
        date: activity.date ?? new Date().toISOString()
    };
    let activities = loadFromStorage(ACTIVITIES_KEY, []);
    console.log("Adding activity:", activities);
    activities.push(newActivity);
    saveToStorage(ACTIVITIES_KEY, activities);
}