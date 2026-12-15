const listingsRepository = require("~root/lib/repositories/listings");
const addSlots = require("../addSlots");

const searchListings = async ({ trade, area, page }) => {
  const [listings, total] = await Promise.all([
    listingsRepository.search({ trade, area, page }),
    listingsRepository.countSearch({ trade, area })
  ]);

  return {
    listings: await addSlots(listings, listingsRepository.listOpenSlots),
    total
  };
};

module.exports = searchListings;
