const yup = require("yup");
const userTypes = require("~root/constants/userTypes");
const { USER_STATUSES } = require("~root/constants/moderation");

const getUsersSchema = yup.object().shape({
  search: yup
    .string()
    .trim()
    .max(100)
    .default(""),
  role: yup
    .string()
    .oneOf([...Object.values(userTypes), null])
    .nullable()
    .default(null),
  status: yup
    .string()
    .oneOf([...USER_STATUSES, null])
    .nullable()
    .default(null),
  page: yup
    .number()
    .integer()
    .min(1)
    .max(100000)
    .default(1)
});

module.exports = getUsersSchema;
