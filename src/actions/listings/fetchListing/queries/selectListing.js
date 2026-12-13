const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");
const isVisible = require("../../queries/isVisible");
const listingColumns = require("../../queries/listingColumns");

const selectListing = ({ listingId }) => submitQuery`
    SELECT ${listingColumns()}
    FROM listings
    JOIN users ON users.user_id = listings.provider_id
    WHERE listings.listing_id = ${listingId}
    AND ${isVisible()}
`;

module.exports = getFirst(camelKeys(selectListing));
