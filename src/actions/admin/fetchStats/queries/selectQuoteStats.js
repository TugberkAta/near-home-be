const { submitQuery, getFirst } = require("~root/lib/database");

const selectQuoteStats = () => submitQuery`
    SELECT
      COUNT(*) AS total,
      COUNT(IF(status = 'requested', 1, NULL)) AS requested,
      COUNT(IF(status = 'accepted', 1, NULL)) AS accepted,
      COUNT(IF(status = 'declined', 1, NULL)) AS declined
    FROM quotes
`;

module.exports = getFirst(selectQuoteStats);
