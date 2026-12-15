const { inTransaction } = require("~root/lib/database");
const quotesRepository = require("~root/lib/repositories/quotes");
const { ConflictError, NotFoundError } = require("~root/utils/errors");
const { localNow } = require("~root/utils/localTime");
const selectOverlap = require("~root/actions/bookings/queries/selectOverlap");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");
const insertBooking = require("./queries/insertBooking");
const lockProvider = require("./queries/lockProvider");

// FR-2.2: accepting a quote creates its booking
const acceptQuote = ({ quoteId, providerId, price, message }) =>
  inTransaction(async (submitQuery, orm) => {
    await lockProvider({ submitQuery, providerId });

    const quote = await quotesRepository.findForProvider({
      orm,
      quoteId,
      providerId
    });
    if (!quote) throw new NotFoundError();
    if (quote.status !== "requested") throw new ConflictError("answered");
    if (!quote.isAvailable) throw new ConflictError("unavailable");

    const { customerId, startsAt, endsAt } = quote;
    if (startsAt <= localNow()) throw new ConflictError("past");

    const overlap = await selectOverlap({
      submitQuery,
      providerId,
      startsAt,
      endsAt
    });
    if (overlap) throw new ConflictError("overlap");

    // a decline doesn't take the lock, so it can still get in first
    const isAccepted = await quotesRepository.accept({
      orm,
      quoteId,
      price,
      message
    });
    if (!isAccepted) throw new ConflictError("answered");

    const bookingId = await insertBooking({
      submitQuery,
      quoteId,
      providerId,
      customerId,
      startsAt,
      endsAt
    });
    await insertQuoteNotification({
      submitQuery,
      quoteId,
      actorId: providerId,
      type: "quote_accepted"
    });
    return { bookingId };
  });

module.exports = acceptQuote;
