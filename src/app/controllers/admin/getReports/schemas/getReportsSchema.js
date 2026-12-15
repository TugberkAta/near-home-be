const yup = require("yup");
const { REPORT_STATUSES } = require("~root/constants/moderation");

const getReportsSchema = yup.object().shape({
  status: yup
    .string()
    .oneOf([...REPORT_STATUSES, null])
    .nullable()
    .default(null),
  page: yup
    .number()
    .integer()
    .min(1)
    .max(100000)
    .default(1)
});

module.exports = getReportsSchema;
