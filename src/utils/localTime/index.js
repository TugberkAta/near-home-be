// Visits and weekly hours are stored as local times. Set TIME_ZONE when the
// server runs in another zone than the area it serves, e.g. "Europe/London".
const localNow = () =>
  // the Swedish format is YYYY-MM-DD HH:mm:ss
  new Date().toLocaleString("sv-SE", {
    timeZone: process.env.TIME_ZONE || undefined
  });

// 0 is Monday, as in the database
const weekdayOf = date => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;

module.exports = { localNow, weekdayOf };
