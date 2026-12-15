const listingsRepository = require("~root/lib/repositories/listings");
const { NotFoundError } = require("~root/utils/errors");
const addSlots = require("../addSlots");

// Only finds listings customers may see
const fetchListing = async ({ listingId }) => {
  const found = await listingsRepository.findVisible({ listingId });
  if (!found) throw new NotFoundError();

  const [listing] = await addSlots([found], listingsRepository.listOpenSlots);
  return { listing };
};

module.exports = fetchListing;
