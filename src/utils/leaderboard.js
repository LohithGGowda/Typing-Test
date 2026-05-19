/**
 * leaderboard.js
 * localStorage wrapper for persisting and reading leaderboard scores.
 * Each entry stores: { name, usn, role, department, wpm, accuracy, timestamp }
 */

const STORAGE_KEY = "aws_typing_leaderboard";

/**
 * Read all scores, sorted by WPM descending.
 * @returns {Array}
 */
export function getLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const entries = raw ? JSON.parse(raw) : [];
    return [...entries].sort((a, b) => b.wpm - a.wpm);
  } catch {
    return [];
  }
}

/**
 * Read scores filtered by role, sorted by WPM descending.
 * @param {"student"|"faculty"} role
 * @returns {Array}
 */
export function getLeaderboardByRole(role) {
  return getLeaderboard().filter(e => (e.role || "student") === role);
}

/**
 * Save or update a participant's best score.
 * Only updates if the new WPM is higher than the existing entry for that USN.
 * @param {{name, usn, role, department, designation, wpm, accuracy}} entry
 */
export function saveScore({ name, usn, role = "student", department = "", designation = "", wpm, accuracy }) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const entries = raw ? JSON.parse(raw) : [];

    const existingIdx = entries.findIndex(
      e => e.usn.toLowerCase() === usn.toLowerCase()
    );

    const record = { name, usn, role, department, designation, wpm, accuracy, timestamp: Date.now() };

    if (existingIdx >= 0) {
      if (wpm > entries[existingIdx].wpm) {
        entries[existingIdx] = record;
      }
    } else {
      entries.push(record);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage unavailable — silently ignore
  }
}

/**
 * Clear all scores.
 */
export function clearLeaderboard() {
  localStorage.removeItem(STORAGE_KEY);
}
