// Tells the other side of a quote, or of its booking, what the actor did
const insertQuoteNotification = ({
  submitQuery,
  quoteId,
  actorId,
  type
}) => submitQuery`
    INSERT INTO notifications (user_id, actor_id, type, listing_id)
    SELECT
      IF(
        quotes.customer_id = ${actorId},
        listings.provider_id,
        quotes.customer_id
      ),
      ${actorId},
      ${type},
      quotes.listing_id
    FROM quotes
    JOIN listings ON listings.listing_id = quotes.listing_id
    WHERE quotes.quote_id = ${quoteId}
`;

module.exports = insertQuoteNotification;
