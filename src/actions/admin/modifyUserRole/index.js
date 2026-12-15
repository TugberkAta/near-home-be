const updateUserRole = require("./queries/updateUserRole");

const modifyUserRole = async ({ userId, role }) => {
  const { affectedRows } = await updateUserRole({ userId, role });

  return { isFound: affectedRows > 0 };
};

module.exports = modifyUserRole;
