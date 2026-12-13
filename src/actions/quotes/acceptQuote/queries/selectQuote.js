const { camelKeys, getFirst } = require("~root/lib/database");
const isVisible = require("~root/actions/listings/queries/isVisible");

const selectQuote = ({ submitQuery, quoteId, providerId }) => submitQuery`
    SELECT
      quotes.customer_id,
      quotes.starts_at,
      quotes.ends_at,
      quotes.status,
      (
        ${isVisible()} AND customers.suspended_at IS NULL
      ) AS is_available
    FROM quotes
    JOIN listings ON listings.listing_id = quotes.listing_id
    JOIN users ON users.user_id = listings.provider_id
    JOIN users AS customers ON customers.user_id = quotes.customer_id
    WHERE quotes.quote_id = ${quoteId}
    AND listings.provider_id = ${providerId}
`;

module.exports = getFirst(camelKeys(selectQuote));
