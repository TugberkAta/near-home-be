const countUserActivity = require("./queries/countUserActivity");
const selectUserActivity = require("./queries/selectUserActivity");

const fetchUserActivity = async ({ userId, page }) => {
  const [activity, total] = await Promise.all([
    selectUserActivity({ userId, page }),
    countUserActivity({ userId })
  ]);

  return { activity, total };
};

module.exports = fetchUserActivity;
