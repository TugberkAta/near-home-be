const countUsers = require("./queries/countUsers");
const selectUsers = require("./queries/selectUsers");

const fetchUsers = async ({ page, search, role, status }) => {
  const [users, total] = await Promise.all([
    selectUsers({ page, search, role, status }),
    countUsers({ search, role, status })
  ]);

  return { users, total };
};

module.exports = fetchUsers;
