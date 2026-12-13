const { submitQuery, camelKeys } = require("~root/lib/database");

const selectListingStats = () => submitQuery`
    SELECT
      trade,
      COUNT(*) AS total,
      COUNT(unpublished_at) AS unpublished
    FROM listings
    GROUP BY trade
    ORDER BY total DESC, trade
`;

module.exports = camelKeys(selectListingStats);
