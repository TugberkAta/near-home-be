const fetchUsers = require("~root/actions/admin/fetchUsers");
const { PAGE_SIZE } = require("~root/constants/moderation");
const handleAPIError = require("~root/utils/handleAPIError");
const getUsersSchema = require("./schemas/getUsersSchema");

const getUsers = async (req, res) => {
  try {
    const query = await getUsersSchema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });
    const { users, total } = await fetchUsers(query);
    res.send({ users, total, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getUsers;
