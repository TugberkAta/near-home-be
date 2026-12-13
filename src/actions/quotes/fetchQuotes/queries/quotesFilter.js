const { sql } = require("~root/lib/database");

// The quotes on one side: those a provider received or a customer sent
const quotesFilter = ({ userId, isProvider, status }) => sql`
    FROM quotes
    JOIN listings ON listings.listing_id = quotes.listing_id
    JOIN users AS providers ON providers.user_id = listings.provider_id
    JOIN users AS customers ON customers.user_id = quotes.customer_id
    WHERE IF(
      ${isProvider}, listings.provider_id, quotes.customer_id
    ) = ${userId}
    AND (${status} IS NULL OR quotes.status = ${status})
`;

module.exports = quotesFilter;
