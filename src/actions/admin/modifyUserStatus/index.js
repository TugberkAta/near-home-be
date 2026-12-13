const updateUserStatus = require("./queries/updateUserStatus");

const modifyUserStatus = async ({ userId, status }) => {
  const { affectedRows } = await updateUserStatus({ userId, status });

  return { isFound: affectedRows > 0 };
};

module.exports = modifyUserStatus;
