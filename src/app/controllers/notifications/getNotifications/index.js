const fetchNotifications = require("~root/actions/notifications/fetchNotifications");
const { PAGE_SIZE } = require("~root/constants/moderation");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const getNotificationsSchema = require("./schemas/getNotificationsSchema");

const getNotifications = async (req, res) => {
  try {
    const { page, status } = await validate(getNotificationsSchema, req.query);
    const result = await fetchNotifications({
      userId: req.user.userId,
      status,
      page
    });
    res.send({ ...result, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getNotifications;
