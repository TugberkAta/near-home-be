const closeBooking = require("~root/actions/bookings/closeBooking");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const putBookingStatusSchema = require("./schemas/putBookingStatusSchema");

const putBookingStatus = async (req, res) => {
  try {
    const { status } = await validate(putBookingStatusSchema, req.body);
    await closeBooking({
      bookingId: req.params.bookingId,
      userId: req.user.userId,
      status
    });
    res.send({ status });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putBookingStatus;
