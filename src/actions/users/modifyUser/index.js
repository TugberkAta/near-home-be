const updateUserDetails = require("./queries/updateUserDetails");

const modifyUser = async ({
  userId,
  firstName,
  lastName,
  phoneNumber,
  password
}) => {
  const userDetails = await updateUserDetails({
    userId,
    firstName,
    lastName,
    phoneNumber,
    password
  });

  return { userDetails };
};

module.exports = modifyUser;
