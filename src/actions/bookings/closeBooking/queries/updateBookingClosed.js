const { submitQuery } = require("~root/lib/database");

// Only confirmed bookings change; completed and cancelled ones are final
const updateBookingClosed = ({ bookingId, status, userId }) => submitQuery`
    UPDATE bookings
    SET
      cancelled_by = IF(${status} = 'cancelled', ${userId}, NULL),
      closed_at = NOW(),
      status = ${status}
    WHERE booking_id = ${bookingId}
    AND status = 'confirmed'
`;

module.exports = updateBookingClosed;
