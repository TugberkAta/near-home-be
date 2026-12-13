const { inTransaction } = require("~root/lib/database");
const { ConflictError } = require("~root/utils/errors");
const insertReportNotifications = require("~root/actions/notifications/queries/insertReportNotifications");
const fetchListing = require("../fetchListing");
const insertReport = require("./queries/insertReport");

const reportListing = async ({ listingId, reporterId, reason }) => {
  const { listing } = await fetchListing({ listingId });
  if (listing.providerId === reporterId) throw new ConflictError("own_listing");

  await inTransaction(async submitQuery => {
    const { affectedRows } = await insertReport({
      submitQuery,
      listingId,
      reporterId,
      reason
    });
    if (affectedRows === 0) throw new ConflictError("already_reported");

    await insertReportNotifications({ submitQuery, listingId, reporterId });
  });
};

module.exports = reportListing;
