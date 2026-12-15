const yup = require("yup");
const { text } = require("../../../schemas/fields");

const putQuoteAcceptanceSchema = yup.object().shape({
  price: yup
    .number()
    .min(0)
    .max(99999999)
    .required(),
  message: text(1000).default("")
});

module.exports = putQuoteAcceptanceSchema;
