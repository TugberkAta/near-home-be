const { camelKeys, getFirst } = require("~root/lib/database");

const lockListing = ({ submitQuery, listingId }) => submitQuery`
    SELECT provider_id, unpublished_at
    FROM listings
    WHERE listing_id = ${listingId}
    FOR UPDATE
`;

module.exports = getFirst(camelKeys(lockListing));
