const yup = require("yup");
const { USER_STATUSES } = require("~root/constants/moderation");

const putUserStatusSchema = yup.object().shape({
  status: yup
    .string()
    .oneOf(USER_STATUSES)
    .required()
});

module.exports = putUserStatusSchema;
