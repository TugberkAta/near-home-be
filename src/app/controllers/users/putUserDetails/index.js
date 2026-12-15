const jwt = require("jsonwebtoken");
const fetchUserById = require("~root/actions/users/fetchUserById");
const modifyUser = require("~root/actions/users/modifyUser");
const handleAPIError = require("~root/utils/handleAPIError");
const putUserDetailsSchema = require("./schemas/putUserDetailsSchema");

const putUserDetails = async (req, res) => {
  const { userId } = req.user;
  const { firstName, lastName, phoneNumber, password } = req.body;
  try {
    // validate returns the trimmed values
    const details = await putUserDetailsSchema.validate(
      { firstName, lastName, phoneNumber, password },
      { abortEarly: false }
    );

    const { userDetails } = await modifyUser({ userId, ...details });

    const { user } = await fetchUserById({
      userId
    });

    const accessToken = jwt.sign({ ...user }, process.env.JWT_SECRET, {
      expiresIn: "365d" // 1 year
    });

    res.send({
      userDetails,
      accessToken
    });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putUserDetails;
