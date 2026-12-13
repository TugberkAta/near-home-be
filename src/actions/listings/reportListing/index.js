const { ConflictError } = require("~root/utils/errors");
const fetchListing = require("../fetchListing");
const insertReport = require("./queries/insertReport");

const reportListing = async ({ listingId, reporterId, reason }) => {
  const { listing } = await fetchListing({ listingId });
  if (listing.providerId === reporterId) throw new ConflictError("own_listing");

  const { affectedRows } = await insertReport({
    listingId,
    reporterId,
    reason
  });
  if (affectedRows === 0) throw new ConflictError("already_reported");
};

module.exports = reportListing;
