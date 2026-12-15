const countNotifications = require("./queries/countNotifications");
const selectNotifications = require("./queries/selectNotifications");

const fetchNotifications = async ({ userId, status, page }) => {
  const [notifications, total, unreadCount] = await Promise.all([
    selectNotifications({ userId, status, page }),
    countNotifications({ userId, status }),
    countNotifications({ userId, status: "unread" })
  ]);

  return { notifications, total, unreadCount };
};

module.exports = fetchNotifications;
