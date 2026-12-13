const fetchUser = require("~root/actions/admin/fetchUser");
const handleAPIError = require("~root/utils/handleAPIError");

const getUser = async (req, res) => {
  try {
    const { user, totals } = await fetchUser({
      userId: Number(req.params.userId)
    });
    res.send({ user, totals });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getUser;
