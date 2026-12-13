const { inTransaction } = require("~root/lib/database");
const { NotFoundError } = require("~root/utils/errors");
const deleteTimeSlots = require("./queries/deleteTimeSlots");
const insertListing = require("./queries/insertListing");
const insertTimeSlots = require("./queries/insertTimeSlots");
const updateListing = require("./queries/updateListing");

// Creates a listing, or updates the provider's own when given its id
const saveListing = ({ providerId, listingId, timeSlots, ...listing }) =>
  inTransaction(async submitQuery => {
    let id = listingId;
    if (id) {
      const { affectedRows } = await updateListing({
        submitQuery,
        providerId,
        listingId: id,
        listing
      });
      if (affectedRows === 0) throw new NotFoundError();
      await deleteTimeSlots({ submitQuery, listingId: id });
    } else {
      id = await insertListing({ submitQuery, providerId, listing });
    }
    await insertTimeSlots({ submitQuery, listingId: id, timeSlots });
    return { listingId: id };
  });

module.exports = saveListing;
