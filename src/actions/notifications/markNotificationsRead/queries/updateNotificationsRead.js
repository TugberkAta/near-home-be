const { submitQuery } = require("~root/lib/database");

// Without a notificationId, marks all of the user's notifications
const updateNotificationsRead = ({ userId, notificationId }) => submitQuery`
    UPDATE notifications
    SET read_at = NOW()
    WHERE user_id = ${userId}
    AND read_at IS NULL
    AND (${notificationId} IS NULL OR notification_id = ${notificationId})
`;

module.exports = updateNotificationsRead;
