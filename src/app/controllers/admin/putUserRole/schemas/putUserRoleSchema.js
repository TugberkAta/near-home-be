const yup = require("yup");
const userTypes = require("~root/constants/userTypes");

const putUserRoleSchema = yup.object().shape({
  role: yup
    .string()
    .oneOf(Object.values(userTypes))
    .required()
});

module.exports = putUserRoleSchema;
