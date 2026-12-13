const { NotFoundError } = require("~root/utils/errors");
const updateQuoteDeclined = require("./queries/updateQuoteDeclined");

const declineQuote = async ({ quoteId, providerId, message }) => {
  const { affectedRows } = await updateQuoteDeclined({
    quoteId,
    providerId,
    message
  });
  if (affectedRows === 0) throw new NotFoundError();
};

module.exports = declineQuote;
