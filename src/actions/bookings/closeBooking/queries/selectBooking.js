const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");

const selectBooking = ({ bookingId, userId }) => submitQuery`
    SELECT quote_id, provider_id, starts_at
    FROM bookings
    WHERE booking_id = ${bookingId}
    AND ${userId} IN (provider_id, customer_id)
`;

module.exports = getFirst(camelKeys(selectBooking));
