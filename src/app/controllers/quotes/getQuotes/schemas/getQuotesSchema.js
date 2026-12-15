const yup = require("yup");
const { QUOTE_STATUSES } = require("~root/constants/bookings");
const { optionalOneOf, page } = require("../../../schemas/fields");

const getQuotesSchema = yup.object().shape({
  status: optionalOneOf(QUOTE_STATUSES),
  page: page()
});

module.exports = getQuotesSchema;
