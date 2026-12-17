// Dates are stored on the server as UTC midnight (e.g. 2027-01-10T00:00:00.000Z).
// We always read and show them in UTC so a date never shifts by a day in any time zone.

// "2027-01-10T00:00:00.000Z" -> "2027-01-10" (also the format <input type="date"> uses)
export function toDateKey(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

// Today's date in the user's own time zone, as "YYYY-MM-DD"
export function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Show a date like "12 Jan 2027". Returns "—" when there is no date.
export function formatDate(value) {
  const key = toDateKey(value);
  if (!key) return "—";
  return new Date(`${key}T00:00:00Z`).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

// True when the date is today or later (works because "YYYY-MM-DD" text sorts correctly)
export function isTodayOrLater(value) {
  const key = toDateKey(value);
  return key !== "" && key >= todayKey();
}
