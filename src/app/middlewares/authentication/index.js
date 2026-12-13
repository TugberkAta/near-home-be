const jwt = require("jsonwebtoken");
const handleAPIError = require("~root/utils/handleAPIError");
const selectAccount = require("./queries/selectAccount");

const authenticateJWT = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.sendStatus(401);
  }

  let user;
  try {
    user = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
  } catch (err) {
    return res.sendStatus(403);
  }

  // Tokens last a year, so the account is checked on every request: a
  // suspension or role change applies at once.
  try {
    const account = await selectAccount({ userId: user.userId });
    if (!account || account.suspendedAt) {
      return res.sendStatus(403);
    }
    req.user = { ...user, userType: account.userType };
  } catch (err) {
    return handleAPIError(res, err);
  }
  return next();
};

module.exports = authenticateJWT;
