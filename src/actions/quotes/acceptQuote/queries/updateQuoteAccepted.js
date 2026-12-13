const updateQuoteAccepted = ({
  submitQuery,
  quoteId,
  price,
  message
}) => submitQuery`
    UPDATE quotes
    SET
      status = 'accepted',
      price = ${price},
      provider_message = ${message},
      answered_at = NOW()
    WHERE quote_id = ${quoteId}
    AND status = 'requested'
`;

module.exports = updateQuoteAccepted;
