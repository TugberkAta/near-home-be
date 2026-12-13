const reviewBooking = require("~root/actions/bookings/reviewBooking");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const postReviewSchema = require("./schemas/postReviewSchema");

const postReview = async (req, res) => {
  try {
    const { rating, comment } = await validate(postReviewSchema, req.body);
    await reviewBooking({
      bookingId: req.params.bookingId,
      customerId: req.user.userId,
      rating,
      comment
    });
    res.status(201).send({});
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = postReview;
