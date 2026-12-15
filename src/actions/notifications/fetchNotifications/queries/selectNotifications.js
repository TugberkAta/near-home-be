const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const notificationsFilter = require("./notificationsFilter");

const selectNotifications = ({ page, ...filters }) => submitQuery`
    SELECT
      notifications.notification_id,
      notifications.type,
      listings.title AS listing_title,
      CONCAT_WS(' ', actors.first_name, actors.last_name) AS actor_name,
      notifications.read_at,
      notifications.created_at
    ${notificationsFilter(filters)}
    ORDER BY notifications.notification_id DESC
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectNotifications);
