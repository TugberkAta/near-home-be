const countListings = require("./queries/countListings");
const selectListings = require("./queries/selectListings");

const fetchListings = async ({ page, search, status }) => {
  const [listings, total] = await Promise.all([
    selectListings({ page, search, status }),
    countListings({ search, status })
  ]);

  return { listings, total };
};

module.exports = fetchListings;
