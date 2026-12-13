const { submitQuery, getFirst } = require("~root/lib/database");
const searchFilter = require("./searchFilter");

const countListings = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${searchFilter(filters)}
`;

module.exports = getFirst(countListings, "total");
