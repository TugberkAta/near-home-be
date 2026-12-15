const updateNotificationsRead = require("./queries/updateNotificationsRead");

const markNotificationsRead = ({ userId, notificationId = null }) =>
  updateNotificationsRead({ userId, notificationId });

module.exports = markNotificationsRead;
