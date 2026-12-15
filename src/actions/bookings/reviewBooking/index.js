const { inTransaction } = require("~root/lib/database");
const { ConflictError } = require("~root/utils/errors");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");
const insertReview = require("./queries/insertReview");
const selectQuoteId = require("./queries/selectQuoteId");

const reviewBooking = ({ bookingId, customerId, rating, comment }) =>
  inTransaction(async submitQuery => {
    const { affectedRows } = await insertReview({
      submitQuery,
      bookingId,
      customerId,
      rating,
      comment
    });
    if (affectedRows === 0) throw new ConflictError("not_reviewable");

    await insertQuoteNotification({
      submitQuery,
      quoteId: await selectQuoteId({ submitQuery, bookingId }),
      actorId: customerId,
      type: "review_received"
    });
  });

module.exports = reviewBooking;
