const yup = require("yup");
const { LISTING_STATUSES } = require("~root/constants/moderation");

const getListingsSchema = yup.object().shape({
  search: yup
    .string()
    .trim()
    .max(100)
    .default(""),
  status: yup
    .string()
    .oneOf([...LISTING_STATUSES, null])
    .nullable()
    .default(null),
  page: yup
    .number()
    .integer()
    .min(1)
    .max(100000)
    .default(1)
});

module.exports = getListingsSchema;
