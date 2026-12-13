const publishListing = ({ submitQuery, listingId }) => submitQuery`
    UPDATE listings
    SET unpublished_at = NULL
    WHERE listing_id = ${listingId}
`;

module.exports = publishListing;
