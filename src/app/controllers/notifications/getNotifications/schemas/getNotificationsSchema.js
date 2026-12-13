const yup = require("yup");
const { page, optionalOneOf } = require("../../../schemas/fields");

const getNotificationsSchema = yup.object().shape({
  page: page(),
  status: optionalOneOf(["read", "unread"])
});

module.exports = getNotificationsSchema;
