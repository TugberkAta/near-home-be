const { submitQuery, getFirst } = require("~root/lib/database");
const bookingsFilter = require("./bookingsFilter");

const countBookings = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${bookingsFilter(filters)}
`;

module.exports = getFirst(countBookings, "total");
