const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");

const selectReviewStats = () => submitQuery`
    SELECT
      COUNT(*) AS total,
      ROUND(AVG(rating), 1) + 0E0 AS average_rating
    FROM reviews
`;

module.exports = getFirst(camelKeys(selectReviewStats));
