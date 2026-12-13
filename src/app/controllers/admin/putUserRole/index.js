const modifyUserRole = require("~root/actions/admin/modifyUserRole");
const { BAD_REQUEST, NOT_FOUND } = require("~root/constants/HttpStatusCodes");
const handleAPIError = require("~root/utils/handleAPIError");
const putUserRoleSchema = require("./schemas/putUserRoleSchema");

const putUserRole = async (req, res) => {
  const { userId } = req.params;

  try {
    const { role } = await putUserRoleSchema.validate(req.body);
    // also guarantees that one super admin always remains
    if (Number(userId) === req.user.userId) {
      res
        .status(BAD_REQUEST)
        .send([
          { path: "userId", message: "You can't change your own account here." }
        ]);
      return;
    }

    const { isFound } = await modifyUserRole({ userId, role });
    if (!isFound) {
      res.sendStatus(NOT_FOUND);
      return;
    }
    res.send({ userId: Number(userId), role });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putUserRole;
