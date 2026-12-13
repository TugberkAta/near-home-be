const { submitQuery } = require("~root/lib/database");
const { ConflictError } = require("~root/utils/errors");
const { localNow, weekdayOf } = require("~root/utils/localTime");
const fetchListing = require("~root/actions/listings/fetchListing");
const selectOverlap = require("~root/actions/bookings/queries/selectOverlap");
const insertQuote = require("./queries/insertQuote");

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

  const quoteId = await insertQuote({
    listingId,
    customerId,
    message,
    startsAt,
    endsAt
  });
  return { quoteId };
};

module.exports = requestQuote;
