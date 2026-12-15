const { submitQuery, camelKeys } = require("~root/lib/database");

const selectWorkingHours = ({ providerId }) => submitQuery`
    SELECT
      weekday,
      TIME_FORMAT(opens_at, '%H:%i') AS opens_at,
      TIME_FORMAT(closes_at, '%H:%i') AS closes_at
    FROM working_hours
    WHERE provider_id = ${providerId}
    ORDER BY weekday
`;

module.exports = camelKeys(selectWorkingHours);
