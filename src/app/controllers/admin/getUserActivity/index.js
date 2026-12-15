const fetchUserActivity = require("~root/actions/admin/fetchUserActivity");
const { PAGE_SIZE } = require("~root/constants/moderation");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const getUserActivitySchema = require("./schemas/getUserActivitySchema");

const getUserActivity = async (req, res) => {
  try {
    const { page } = await validate(getUserActivitySchema, req.query);
    const { activity, total } = await fetchUserActivity({
      userId: Number(req.params.userId),
      page
    });
    res.send({ activity, total, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getUserActivity;
