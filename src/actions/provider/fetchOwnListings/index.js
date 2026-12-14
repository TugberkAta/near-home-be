const addSlots = require("~root/actions/listings/addSlots");
const listingsRepository = require("~root/lib/repositories/listings");

const fetchOwnListings = async ({ providerId }) => ({
  listings: await addSlots(
    await listingsRepository.listOwn({ providerId }),
    listingsRepository.listTimeSlots
  )
});

module.exports = fetchOwnListings;
