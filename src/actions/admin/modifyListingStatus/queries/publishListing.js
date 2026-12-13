const { submitQuery } = require("~root/lib/database");

const publishListing = ({ listingId }) => submitQuery`
    UPDATE listings
    SET unpublished_at = NULL
    WHERE listing_id = ${listingId}
`;

module.exports = publishListing;
