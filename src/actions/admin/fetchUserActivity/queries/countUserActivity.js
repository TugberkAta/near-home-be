const { submitQuery, getFirst } = require("~root/lib/database");
const userEvents = require("./userEvents");

const countUserActivity = ({ userId }) => submitQuery`
    SELECT COUNT(*) AS total
    FROM (${userEvents({ userId })}) AS events
`;

module.exports = getFirst(countUserActivity, "total");
