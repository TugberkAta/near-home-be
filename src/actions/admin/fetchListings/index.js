const listingsRepository = require("~root/lib/repositories/listings");

const fetchListings = async ({ page, search, status }) => {
  const [listings, total] = await Promise.all([
    listingsRepository.listForModeration({ page, search, status }),
    listingsRepository.countForModeration({ search, status })
  ]);

  return { listings, total };
};

module.exports = fetchListings;
