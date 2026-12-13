const addSlots = require("~root/actions/listings/addSlots");
const selectOwnListings = require("../queries/selectOwnListings");
const selectTimeSlots = require("../queries/selectTimeSlots");

const fetchOwnListings = async ({ providerId }) => ({
  listings: await addSlots(
    await selectOwnListings({ providerId }),
    selectTimeSlots
  )
});

module.exports = fetchOwnListings;
