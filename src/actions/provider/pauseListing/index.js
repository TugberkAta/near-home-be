const { NotFoundError } = require("~root/utils/errors");
const updateListingPaused = require("./queries/updateListingPaused");

const pauseListing = async ({ providerId, listingId, isPaused }) => {
  const { affectedRows } = await updateListingPaused({
    providerId,
    listingId,
    isPaused
  });
  if (affectedRows === 0) throw new NotFoundError();
};

module.exports = pauseListing;
