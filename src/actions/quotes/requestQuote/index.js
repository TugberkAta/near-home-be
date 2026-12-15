const { inTransaction, submitQuery } = require("~root/lib/database");
const quotesRepository = require("~root/lib/repositories/quotes");
const { ConflictError } = require("~root/utils/errors");
const { localNow, weekdayOf } = require("~root/utils/localTime");
const fetchListing = require("~root/actions/listings/fetchListing");
const selectOverlap = require("~root/actions/bookings/queries/selectOverlap");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");

const requestQuote = async ({
  listingId,
  customerId,
  message,
  date,
  startTime,
  endTime
}) => {
  const { listing } = await fetchListing({ listingId });
  const startsAt = `${date} ${startTime}:00`;
  const endsAt = `${date} ${endTime}:00`;

  if (startsAt <= localNow()) throw new ConflictError("past");

  const weekday = weekdayOf(date);
  const isOpen = listing.timeSlots.some(
    slot =>
      slot.weekday === weekday &&
      slot.opensAt <= startTime &&
      slot.closesAt >= endTime
  );
  if (!isOpen) throw new ConflictError("outside_hours");

  const overlap = await selectOverlap({
    submitQuery,
    providerId: listing.providerId,
    startsAt,
    endsAt
  });
  if (overlap) throw new ConflictError("overlap");

  return inTransaction(async (submitInTransaction, orm) => {
    const quoteId = await quotesRepository.insert({
      orm,
      listingId,
      customerId,
      message,
      startsAt,
      endsAt
    });
    await insertQuoteNotification({
      submitQuery: submitInTransaction,
      quoteId,
      actorId: customerId,
      type: "quote_requested"
    });
    return { quoteId };
  });
};

module.exports = requestQuote;
