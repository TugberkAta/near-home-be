const { sql } = require("~root/lib/database");
const isVisible = require("../../queries/isVisible");

// A null trade and an empty area match every listing
const searchFilter = ({ trade, area }) => sql`
    FROM listings
    JOIN users ON users.user_id = listings.provider_id
    WHERE ${isVisible()}
    AND (${trade} IS NULL OR listings.trade = ${trade})
    AND LOCATE(${area}, listings.area) > 0
`;

module.exports = searchFilter;
