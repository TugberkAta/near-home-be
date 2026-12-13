const publishListing = require("./queries/publishListing");
const unpublishListing = require("./queries/unpublishListing");

const modifyListingStatus = async ({ listingId, status, moderatorId }) => {
  const { affectedRows } =
    status === "unpublished"
      ? await unpublishListing({ listingId, moderatorId })
      : await publishListing({ listingId });

  return { isFound: affectedRows > 0 };
};

module.exports = modifyListingStatus;
