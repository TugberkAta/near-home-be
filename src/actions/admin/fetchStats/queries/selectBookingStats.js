const { submitQuery, getFirst } = require("~root/lib/database");

const selectBookingStats = () => submitQuery`
    SELECT
      COUNT(*) AS total,
      COUNT(IF(status = 'confirmed', 1, NULL)) AS confirmed,
      COUNT(IF(status = 'completed', 1, NULL)) AS completed,
      COUNT(IF(status = 'cancelled', 1, NULL)) AS cancelled
    FROM bookings
`;

module.exports = getFirst(selectBookingStats);
