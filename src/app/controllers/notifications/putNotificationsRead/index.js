const markNotificationsRead = require("~root/actions/notifications/markNotificationsRead");
const handleAPIError = require("~root/utils/handleAPIError");

const putNotificationsRead = async (req, res) => {
  try {
    await markNotificationsRead({
      userId: req.user.userId,
      notificationId: req.params.notificationId
    });
    res.send({});
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putNotificationsRead;
