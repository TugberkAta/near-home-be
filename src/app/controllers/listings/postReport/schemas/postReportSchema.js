const yup = require("yup");
const { text } = require("../../../schemas/fields");

const postReportSchema = yup.object().shape({
  reason: text(500).required()
});

module.exports = postReportSchema;
