const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const listingColumns = require("../../queries/listingColumns");
const searchFilter = require("./searchFilter");

const selectListings = ({ page, ...filters }) => submitQuery`
    SELECT ${listingColumns()}
    ${searchFilter(filters)}
    ORDER BY average_rating DESC, review_count DESC, listings.listing_id DESC
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectListings);
