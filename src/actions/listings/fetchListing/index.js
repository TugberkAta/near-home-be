const { NotFoundError } = require("~root/utils/errors");
const addSlots = require("../addSlots");
const selectOpenSlots = require("../queries/selectOpenSlots");
const selectListing = require("./queries/selectListing");

// Only finds listings customers may see
const fetchListing = async ({ listingId }) => {
  const found = await selectListing({ listingId });
  if (!found) throw new NotFoundError();

  const [listing] = await addSlots([found], selectOpenSlots);
  return { listing };
};

module.exports = fetchListing;
