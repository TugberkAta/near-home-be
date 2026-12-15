const { submitQuery, getFirst } = require("~root/lib/database");

const selectReportStats = () => submitQuery`
    SELECT
      COUNT(*) AS total,
      COUNT(IF(status = 'open', 1, NULL)) AS open
    FROM listing_reports
`;

module.exports = getFirst(selectReportStats);
