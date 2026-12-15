const { inTransaction } = require("~root/lib/database");
const quotesRepository = require("~root/lib/repositories/quotes");
const { NotFoundError } = require("~root/utils/errors");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");

const declineQuote = ({ quoteId, providerId, message }) =>
  inTransaction(async (submitQuery, orm) => {
    const isDeclined = await quotesRepository.decline({
      orm,
      quoteId,
      providerId,
      message
    });
    if (!isDeclined) throw new NotFoundError();

    await insertQuoteNotification({
      submitQuery,
      quoteId,
      actorId: providerId,
      type: "quote_declined"
    });
  });

module.exports = declineQuote;
