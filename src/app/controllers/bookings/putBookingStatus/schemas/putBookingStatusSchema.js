const yup = require("yup");

const putBookingStatusSchema = yup.object().shape({
  status: yup
    .string()
    .oneOf(["completed", "cancelled"])
    .required()
});

module.exports = putBookingStatusSchema;
