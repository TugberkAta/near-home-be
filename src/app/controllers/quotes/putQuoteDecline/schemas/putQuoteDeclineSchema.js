const yup = require("yup");
const { text } = require("../../../schemas/fields");

const putQuoteDeclineSchema = yup.object().shape({
  message: text(1000).default("")
});

module.exports = putQuoteDeclineSchema;
