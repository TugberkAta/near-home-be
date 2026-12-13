const { inTransaction } = require("~root/lib/database");
const insertModerationNotification = require("~root/actions/notifications/queries/insertModerationNotification");
const lockListing = require("./queries/lockListing");
const publishListing = require("./queries/publishListing");
const unpublishListing = require("./queries/unpublishListing");

const modifyListingStatus = ({ listingId, status, moderatorId }) =>
  inTransaction(async submitQuery => {
    const listing = await lockListing({ submitQuery, listingId });
    if (!listing) return { isFound: false };

    const isUnpublishing = status === "unpublished";
    if (isUnpublishing) {
      await unpublishListing({ submitQuery, listingId, moderatorId });
    } else {
      await publishListing({ submitQuery, listingId });
    }

    // repeating the same status changes nothing for the provider
    if (isUnpublishing !== Boolean(listing.unpublishedAt)) {
      await insertModerationNotification({
        submitQuery,
        listingId,
        providerId: listing.providerId,
        type: isUnpublishing ? "listing_unpublished" : "listing_republished"
      });
    }
    return { isFound: true };
  });

module.exports = modifyListingStatus;
