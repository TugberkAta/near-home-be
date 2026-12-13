const { submitQuery } = require("~root/lib/database");

// FR-3.1: only for the customer's own completed booking, and only once. The
// unique key on booking_id guards against two requests at the same moment.
const insertReview = ({
  bookingId,
  customerId,
  rating,
  comment
}) => submitQuery`
    INSERT IGNORE INTO reviews (booking_id, rating, comment)
    SELECT booking_id, ${rating}, ${comment}
    FROM bookings
    WHERE booking_id = ${bookingId}
    AND customer_id = ${customerId}
    AND status = 'completed'
`;

module.exports = insertReview;
