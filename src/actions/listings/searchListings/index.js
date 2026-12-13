const countListings = require("./queries/countListings");
const selectListings = require("./queries/selectListings");
const selectOpenSlots = require("../queries/selectOpenSlots");
const addSlots = require("../addSlots");

const searchListings = async ({ trade, area, page }) => {
  const [listings, total] = await Promise.all([
    selectListings({ trade, area, page }),
    countListings({ trade, area })
  ]);

  return { listings: await addSlots(listings, selectOpenSlots), total };
};

module.exports = searchListings;
