const listingsRepository = require("~root/lib/repositories/listings");
const selectUserStats = require("./queries/selectUserStats");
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
    listingsRepository.countByTrade(),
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
