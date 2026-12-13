const { inTransaction } = require("~root/lib/database");
const { ConflictError, NotFoundError } = require("~root/utils/errors");
const { localNow } = require("~root/utils/localTime");
const selectOverlap = require("~root/actions/bookings/queries/selectOverlap");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");
const insertBooking = require("./queries/insertBooking");
const lockProvider = require("./queries/lockProvider");
const selectQuote = require("./queries/selectQuote");
const updateQuoteAccepted = require("./queries/updateQuoteAccepted");

// FR-2.2: accepting a quote creates its booking
const acceptQuote = ({ quoteId, providerId, price, message }) =>
  inTransaction(async submitQuery => {
    await lockProvider({ submitQuery, providerId });

    const quote = await selectQuote({ submitQuery, quoteId, providerId });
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
    const { affectedRows } = await updateQuoteAccepted({
      submitQuery,
      quoteId,
      price,
      message
    });
    if (affectedRows === 0) throw new ConflictError("answered");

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
