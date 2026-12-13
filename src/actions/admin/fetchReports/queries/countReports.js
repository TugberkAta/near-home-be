const { submitQuery, getFirst } = require("~root/lib/database");
const reportsFilter = require("./reportsFilter");

const countReports = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${reportsFilter(filters)}
`;

module.exports = getFirst(countReports, "total");
