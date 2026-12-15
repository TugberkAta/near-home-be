const { inTransaction } = require("~root/lib/database");
const { ConflictError, NotFoundError } = require("~root/utils/errors");
const { localNow } = require("~root/utils/localTime");
const insertQuoteNotification = require("~root/actions/notifications/queries/insertQuoteNotification");
const selectBooking = require("./queries/selectBooking");
const updateBookingClosed = require("./queries/updateBookingClosed");

// Providers complete a visit once it has started, or cancel it at any time;
// customers may cancel until it starts
const closeBooking = async ({ bookingId, userId, status }) => {
  const booking = await selectBooking({ bookingId, userId });
  if (!booking) throw new NotFoundError();

  const isProvider = booking.providerId === userId;
  const hasStarted = booking.startsAt <= localNow();
  if (status === "completed" && !isProvider) throw new NotFoundError();
  if (status === "completed" && !hasStarted) {
    throw new ConflictError("not_started");
  }
  if (status === "cancelled" && !isProvider && hasStarted) {
    throw new ConflictError("started");
  }

  await inTransaction(async submitQuery => {
    const { affectedRows } = await updateBookingClosed({
      submitQuery,
      bookingId,
      status,
      userId
    });
    if (affectedRows === 0) throw new ConflictError("closed");

    await insertQuoteNotification({
      submitQuery,
      quoteId: booking.quoteId,
      actorId: userId,
      type: `booking_${status}`
    });
  });
};

module.exports = closeBooking;
