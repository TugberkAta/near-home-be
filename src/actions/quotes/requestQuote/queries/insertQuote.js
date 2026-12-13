const { getInsertId } = require("~root/lib/database");

const insertQuote = ({
  submitQuery,
  listingId,
  customerId,
  message,
  startsAt,
  endsAt
}) => submitQuery`
    INSERT INTO quotes (listing_id, customer_id, message, starts_at, ends_at)
    VALUES (
      ${listingId}, ${customerId}, ${message}, ${startsAt}, ${endsAt}
    )
`;

module.exports = getInsertId(insertQuote);
