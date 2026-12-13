const countBookings = require("./queries/countBookings");
const selectBookings = require("./queries/selectBookings");

const fetchBookings = async ({ page, ...filters }) => {
  const [bookings, total] = await Promise.all([
    selectBookings({ page, ...filters }),
    countBookings(filters)
  ]);

  return { bookings, total };
};

module.exports = fetchBookings;
