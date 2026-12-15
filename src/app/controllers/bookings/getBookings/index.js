const fetchBookings = require("~root/actions/bookings/fetchBookings");
const { BOOKINGS_PAGE_SIZE } = require("~root/constants/bookings");
const { PROVIDER } = require("~root/constants/userTypes");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const getBookingsSchema = require("./schemas/getBookingsSchema");

const getBookings = async (req, res) => {
  try {
    const query = await validate(getBookingsSchema, req.query);
    const { bookings, total } = await fetchBookings({
      ...query,
      userId: req.user.userId,
      isProvider: req.user.userType === PROVIDER
    });
    res.send({ bookings, total, pageSize: BOOKINGS_PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getBookings;
