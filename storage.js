const STORAGE_KEY = "apex_kart_state_v3";
const USER_KEY = "apex_kart_user_v1";

function saveStateToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ slots: state.slots, bookings: state.bookings }));
  } catch (error) {
    console.warn("Не удалось сохранить состояние", error);
  }
}

function loadStateFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    console.warn("Не удалось прочитать состояние", error);
    return null;
  }
}

function clearSavedState() {
  localStorage.removeItem(STORAGE_KEY);
}

function saveUserToStorage(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function loadUserFromStorage() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function clearUserStorage() {
  localStorage.removeItem(USER_KEY);
}
