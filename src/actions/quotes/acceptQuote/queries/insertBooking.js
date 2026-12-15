const { getInsertId } = require("~root/lib/database");

const insertBooking = ({
  submitQuery,
  quoteId,
  providerId,
  customerId,
  startsAt,
  endsAt
}) => submitQuery`
    INSERT INTO bookings (
      quote_id, provider_id, customer_id, starts_at, ends_at
    )
    VALUES (
      ${quoteId}, ${providerId}, ${customerId}, ${startsAt}, ${endsAt}
    )
`;

module.exports = getInsertId(insertBooking);
