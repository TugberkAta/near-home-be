const createUser = require("~root/actions/users/createUser");
const handleAPIError = require("~root/utils/handleAPIError");
const { SUPER_ADMIN, ADMIN } = require("~root/constants/userTypes");
const selectUserTypeById = require("./schemas/queries/selectUserTypeById");
const postUserSchema = require("./schemas/postUserSchema");

const postUser = async (req, res) => {
  const { firstName, lastName, email, password, userTypeId } = req.body;

  try {
    await postUserSchema.validate(
      {
        firstName,
        lastName,
        email,
        password,
        userTypeId
      },
      {
        abortEarly: false
      }
    );

    // only super admins may create other administrators
    const userType = await selectUserTypeById({ userTypeId });
    if (
      [SUPER_ADMIN, ADMIN].includes(userType) &&
      req.user.userType !== SUPER_ADMIN
    ) {
      res.sendStatus(403);
      return;
    }

    const { user } = await createUser({
      firstName,
      lastName,
      email,
      password,
      userTypeId
    });

    res.status(201).send({
      user
    });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = postUser;
