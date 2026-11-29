const jwt = require("jsonwebtoken");
const fetchUser = require("~root/actions/users/fetchUser");
const handleAPIError = require("~root/utils/handleAPIError");
const loginSchema = require("./schemas/loginSchema");

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    await loginSchema.validate(
      { email, password },
      {
        abortEarly: false,
        strict: true
      }
    );

    const { user } = await fetchUser({ email, password });

    if (user) {
      const accessToken = jwt.sign({ ...user }, process.env.JWT_SECRET, {
        expiresIn: "365d" // 1 year
      });

      res.json({
        accessToken
      });
    } else {
      res.status(401).send("Username or password incorrect");
    }
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = login;
