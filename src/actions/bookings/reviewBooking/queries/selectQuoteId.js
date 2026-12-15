const { getFirst } = require("~root/lib/database");

const selectQuoteId = ({ submitQuery, bookingId }) => submitQuery`
    SELECT quote_id FROM bookings WHERE booking_id = ${bookingId}
`;

module.exports = getFirst(selectQuoteId, "quote_id");
