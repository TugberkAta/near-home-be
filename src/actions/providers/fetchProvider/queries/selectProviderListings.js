const { submitQuery, camelKeys } = require("~root/lib/database");
const isVisible = require("~root/actions/listings/queries/isVisible");
const listingColumns = require("~root/actions/listings/queries/listingColumns");

const selectProviderListings = ({ providerId }) => submitQuery`
    SELECT ${listingColumns()}
    FROM listings
    JOIN users ON users.user_id = listings.provider_id
    WHERE listings.provider_id = ${providerId}
    AND ${isVisible()}
    ORDER BY listings.listing_id DESC
`;

module.exports = camelKeys(selectProviderListings);
