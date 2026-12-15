const { submitQuery, getFirst } = require("~root/lib/database");
const usersFilter = require("./usersFilter");

const countUsers = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${usersFilter(filters)}
`;

module.exports = getFirst(countUsers, "total");
