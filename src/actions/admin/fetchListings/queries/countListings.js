const { submitQuery, getFirst } = require("~root/lib/database");
const listingsFilter = require("./listingsFilter");

const countListings = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${listingsFilter(filters)}
`;

module.exports = getFirst(countListings, "total");
