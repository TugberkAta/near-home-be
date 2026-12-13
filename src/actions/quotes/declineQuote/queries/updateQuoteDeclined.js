const { submitQuery } = require("~root/lib/database");

const updateQuoteDeclined = ({ quoteId, providerId, message }) => submitQuery`
    UPDATE quotes
    JOIN listings ON listings.listing_id = quotes.listing_id
    SET
      quotes.status = 'declined',
      quotes.provider_message = ${message},
      quotes.answered_at = NOW()
    WHERE quotes.quote_id = ${quoteId}
    AND listings.provider_id = ${providerId}
    AND quotes.status = 'requested'
`;

module.exports = updateQuoteDeclined;
