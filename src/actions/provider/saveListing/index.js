const { inTransaction } = require("~root/lib/database");
const listingsRepository = require("~root/lib/repositories/listings");
const { NotFoundError } = require("~root/utils/errors");

// Creates a listing, or updates the provider's own when given its id
const saveListing = ({ providerId, listingId, timeSlots, ...listing }) =>
  inTransaction(async (submitQuery, orm) => {
    let id = listingId;
    if (id) {
      const isFound = await listingsRepository.update({
        orm,
        providerId,
        listingId: id,
        listing
      });
      if (!isFound) throw new NotFoundError();
    } else {
      id = await listingsRepository.insert({ orm, providerId, listing });
    }
    await listingsRepository.replaceTimeSlots({
      orm,
      listingId: id,
      timeSlots
    });
    return { listingId: id };
  });

module.exports = saveListing;
