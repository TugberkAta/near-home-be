const selectUserStats = require("./queries/selectUserStats");
const selectListingStats = require("./queries/selectListingStats");
const selectReportStats = require("./queries/selectReportStats");

const fetchStats = async () => {
  const [usersByRole, listingsByTrade, reports] = await Promise.all([
    selectUserStats(),
    selectListingStats(),
    selectReportStats()
  ]);

  return { stats: { usersByRole, listingsByTrade, reports } };
};

module.exports = fetchStats;
