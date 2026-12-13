const { inTransaction } = require("~root/lib/database");
const { NotFoundError } = require("~root/utils/errors");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");
const updateQuoteDeclined = require("./queries/updateQuoteDeclined");

const declineQuote = ({ quoteId, providerId, message }) =>
  inTransaction(async submitQuery => {
    const { affectedRows } = await updateQuoteDeclined({
      submitQuery,
      quoteId,
      providerId,
      message
    });
    if (affectedRows === 0) throw new NotFoundError();

    await insertQuoteNotification({
      submitQuery,
      quoteId,
      actorId: providerId,
      type: "quote_declined"
    });
  });

module.exports = declineQuote;
