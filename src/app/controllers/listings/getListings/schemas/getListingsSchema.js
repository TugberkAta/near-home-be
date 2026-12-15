const yup = require("yup");
const { TRADES } = require("~root/constants/trades");
const { optionalOneOf, page, text } = require("../../../schemas/fields");

const getListingsSchema = yup.object().shape({
  trade: optionalOneOf(TRADES),
  area: text(100).default(""),
  page: page()
});

module.exports = getListingsSchema;
