// Runs after authentication, which sets the user's current role
const authorise = ({ roles }) => (req, res, next) => {
  if (roles.includes(req.user.userType)) {
    return next();
  }
  return res.sendStatus(403);
};

module.exports = authorise;
