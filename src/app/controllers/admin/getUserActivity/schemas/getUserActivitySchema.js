const yup = require("yup");
const { page } = require("../../../schemas/fields");

const getUserActivitySchema = yup.object().shape({
  page: page()
});

module.exports = getUserActivitySchema;
