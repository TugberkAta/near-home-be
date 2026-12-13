const { submitQuery, getFirst } = require("~root/lib/database");
const quotesFilter = require("./quotesFilter");

const countQuotes = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${quotesFilter(filters)}
`;

module.exports = getFirst(countQuotes, "total");
