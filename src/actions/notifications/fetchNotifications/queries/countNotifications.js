const { submitQuery, getFirst } = require("~root/lib/database");
const notificationsFilter = require("./notificationsFilter");

const countNotifications = filters => submitQuery`
    SELECT COUNT(*) AS total
    ${notificationsFilter(filters)}
`;

module.exports = getFirst(countNotifications, "total");
