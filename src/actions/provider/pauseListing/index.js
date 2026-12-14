const listingsRepository = require("~root/lib/repositories/listings");
const { NotFoundError } = require("~root/utils/errors");

const pauseListing = async ({ providerId, listingId, isPaused }) => {
  const isFound = await listingsRepository.setPaused({
    providerId,
    listingId,
    isPaused
  });
  if (!isFound) throw new NotFoundError();
};

module.exports = pauseListing;
