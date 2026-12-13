const { sql } = require("~root/lib/database");

// Null filters match every booking; from and to are dates, `to` excluded
const bookingsFilter = ({ userId, isProvider, status, from, to }) => sql`
    FROM bookings
    JOIN quotes ON quotes.quote_id = bookings.quote_id
    JOIN listings ON listings.listing_id = quotes.listing_id
    JOIN users AS providers ON providers.user_id = bookings.provider_id
    JOIN users AS customers ON customers.user_id = bookings.customer_id
    LEFT JOIN reviews ON reviews.booking_id = bookings.booking_id
    WHERE IF(
      ${isProvider}, bookings.provider_id, bookings.customer_id
    ) = ${userId}
    AND (${status} IS NULL OR bookings.status = ${status})
    AND (${from} IS NULL OR bookings.starts_at >= ${from})
    AND (${to} IS NULL OR bookings.starts_at < ${to})
`;

module.exports = bookingsFilter;
