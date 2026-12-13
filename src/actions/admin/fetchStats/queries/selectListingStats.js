const { submitQuery, camelKeys } = require("~root/lib/database");
const isVisible = require("~root/actions/listings/queries/isVisible");

const selectListingStats = () => submitQuery`
    SELECT
      listings.trade,
      COUNT(*) AS total,
      COUNT(IF(${isVisible()}, 1, NULL)) AS published,
      COUNT(listings.unpublished_at) AS unpublished
    FROM listings
    JOIN users ON users.user_id = listings.provider_id
    GROUP BY listings.trade
    ORDER BY total DESC, listings.trade
`;

module.exports = camelKeys(selectListingStats);
