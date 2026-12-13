const { NotFoundError } = require("~root/utils/errors");
const selectUser = require("./queries/selectUser");
const selectUserTotals = require("./queries/selectUserTotals");

const fetchUser = async ({ userId }) => {
  const user = await selectUser({ userId });
  if (!user) throw new NotFoundError();

  return { user, totals: await selectUserTotals({ userId }) };
};

module.exports = fetchUser;
