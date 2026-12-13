const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const isVisible = require("~root/actions/listings/queries/isVisible");
const listingsFilter = require("./listingsFilter");

const selectListings = ({ page, ...filters }) => submitQuery`
    SELECT
      listing_id,
      title,
      trade,
      area,
      price_guide,
      unpublished_at,
      ${isVisible()} AS is_visible,
      listings.created_at,
      CONCAT_WS(' ', first_name, last_name) AS provider_name,
      (
        SELECT COUNT(*)
        FROM listing_reports
        WHERE listing_reports.listing_id = listings.listing_id
        AND status = 'open'
      ) AS open_reports
    ${listingsFilter(filters)}
    ORDER BY listings.created_at DESC, listing_id DESC
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectListings);
