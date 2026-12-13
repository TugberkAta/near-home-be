const modifyUserStatus = require("~root/actions/admin/modifyUserStatus");
const { BAD_REQUEST, NOT_FOUND } = require("~root/constants/HttpStatusCodes");
const handleAPIError = require("~root/utils/handleAPIError");
const putUserStatusSchema = require("./schemas/putUserStatusSchema");

const putUserStatus = async (req, res) => {
  const { userId } = req.params;

  try {
    const { status } = await putUserStatusSchema.validate(req.body);
    // also guarantees that one super admin always remains
    if (Number(userId) === req.user.userId) {
      res
        .status(BAD_REQUEST)
        .send([
          { path: "userId", message: "You can't change your own account here." }
        ]);
      return;
    }

    const { isFound } = await modifyUserStatus({ userId, status });
    if (!isFound) {
      res.sendStatus(NOT_FOUND);
      return;
    }
    res.send({ userId: Number(userId), status });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putUserStatus;
