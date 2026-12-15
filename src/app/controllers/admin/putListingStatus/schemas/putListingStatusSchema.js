const yup = require("yup");
const { LISTING_STATUSES } = require("~root/constants/moderation");

const putListingStatusSchema = yup.object().shape({
  status: yup
    .string()
    .oneOf(LISTING_STATUSES)
    .required()
});

module.exports = putListingStatusSchema;
