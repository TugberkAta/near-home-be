const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const quotesFilter = require("./quotesFilter");

const selectQuotes = ({ page, ...filters }) => submitQuery`
    SELECT
      quotes.quote_id,
      quotes.listing_id,
      listings.title AS listing_title,
      listings.provider_id,
      CONCAT_WS(' ', providers.first_name, providers.last_name)
        AS provider_name,
      CONCAT_WS(' ', customers.first_name, customers.last_name)
        AS customer_name,
      quotes.message,
      quotes.starts_at,
      quotes.ends_at,
      quotes.status,
      quotes.price + 0E0 AS price,
      COALESCE(quotes.provider_message, '') AS provider_message,
      quotes.created_at
    ${quotesFilter(filters)}
    ORDER BY quotes.quote_id DESC
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectQuotes);
