const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");

// Both sides of the marketplace, since a user's role can change
const selectUserTotals = ({ userId }) => submitQuery`
    SELECT
      (
        SELECT COUNT(*) FROM quotes WHERE customer_id = ${userId}
      ) AS quotes_requested,
      (
        SELECT COUNT(*) FROM bookings WHERE customer_id = ${userId}
      ) AS customer_bookings,
      (
        SELECT COUNT(*)
        FROM reviews
        JOIN bookings ON bookings.booking_id = reviews.booking_id
        WHERE bookings.customer_id = ${userId}
      ) AS reviews_written,
      (
        SELECT COUNT(*) FROM listings WHERE provider_id = ${userId}
      ) AS listings,
      (
        SELECT COUNT(*)
        FROM quotes
        JOIN listings ON listings.listing_id = quotes.listing_id
        WHERE listings.provider_id = ${userId}
      ) AS quotes_received,
      (
        SELECT COUNT(*) FROM bookings WHERE provider_id = ${userId}
      ) AS provider_bookings,
      (
        SELECT COUNT(*)
        FROM reviews
        JOIN bookings ON bookings.booking_id = reviews.booking_id
        WHERE bookings.provider_id = ${userId}
      ) AS reviews_received,
      (
        SELECT ROUND(AVG(rating), 1) + 0E0
        FROM reviews
        JOIN bookings ON bookings.booking_id = reviews.booking_id
        WHERE bookings.provider_id = ${userId}
      ) AS average_rating,
      (
        SELECT COUNT(*)
        FROM listing_reports
        JOIN listings ON listings.listing_id = listing_reports.listing_id
        WHERE listings.provider_id = ${userId}
      ) AS reports_received,
      (
        SELECT COUNT(*) FROM listing_reports WHERE reporter_id = ${userId}
      ) AS reports_sent,
      (
        SELECT COUNT(*) FROM listing_reports WHERE resolved_by = ${userId}
      ) AS reports_resolved
`;

module.exports = getFirst(camelKeys(selectUserTotals));
