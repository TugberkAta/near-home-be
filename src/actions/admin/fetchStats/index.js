const selectUserStats = require("./queries/selectUserStats");
const selectListingStats = require("./queries/selectListingStats");
const selectReportStats = require("./queries/selectReportStats");
const selectQuoteStats = require("./queries/selectQuoteStats");
const selectBookingStats = require("./queries/selectBookingStats");
const selectReviewStats = require("./queries/selectReviewStats");

const fetchStats = async () => {
  const [
    usersByRole,
    listingsByTrade,
    reports,
    quotes,
    bookings,
    reviews
  ] = await Promise.all([
    selectUserStats(),
    selectListingStats(),
    selectReportStats(),
    selectQuoteStats(),
    selectBookingStats(),
    selectReviewStats()
  ]);

  return {
    stats: { usersByRole, listingsByTrade, reports, quotes, bookings, reviews }
  };
};

module.exports = fetchStats;
