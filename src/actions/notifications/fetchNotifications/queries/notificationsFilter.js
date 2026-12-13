const { sql } = require("~root/lib/database");

// A null status matches both read and unread
const notificationsFilter = ({ userId, status }) => sql`
    FROM notifications
    JOIN listings ON listings.listing_id = notifications.listing_id
    LEFT JOIN users AS actors ON actors.user_id = notifications.actor_id
    WHERE notifications.user_id = ${userId}
    AND (
      ${status} IS NULL
      OR (notifications.read_at IS NOT NULL) = ${status === "read"}
    )
`;

module.exports = notificationsFilter;
