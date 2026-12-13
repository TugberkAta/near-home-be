const { submitQuery, camelKeys } = require("~root/lib/database");

const selectTimeSlots = ({ listingIds }) => submitQuery`
    SELECT
      listing_id,
      weekday,
      TIME_FORMAT(opens_at, '%H:%i') AS opens_at,
      TIME_FORMAT(closes_at, '%H:%i') AS closes_at
    FROM listing_time_slots
    WHERE listing_id IN (${listingIds})
    ORDER BY weekday
`;

module.exports = camelKeys(selectTimeSlots);
