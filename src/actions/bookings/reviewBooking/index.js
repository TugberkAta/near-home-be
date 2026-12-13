const { ConflictError } = require("~root/utils/errors");
const insertReview = require("./queries/insertReview");

const reviewBooking = async ({ bookingId, customerId, rating, comment }) => {
  const { affectedRows } = await insertReview({
    bookingId,
    customerId,
    rating,
    comment
  });
  if (affectedRows === 0) throw new ConflictError("not_reviewable");
};

module.exports = reviewBooking;
