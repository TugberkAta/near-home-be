const yup = require("yup");
const { BOOKING_STATUSES } = require("~root/constants/bookings");
const { date, optionalOneOf, page } = require("../../../schemas/fields");

const getBookingsSchema = yup.object().shape({
  status: optionalOneOf(BOOKING_STATUSES),
  from: date()
    .nullable()
    .default(null),
  to: date()
    .nullable()
    .default(null),
  page: page()
});

module.exports = getBookingsSchema;
