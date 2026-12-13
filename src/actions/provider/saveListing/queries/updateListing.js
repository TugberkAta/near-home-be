const updateListing = ({
  submitQuery,
  providerId,
  listingId,
  listing
}) => submitQuery`
    UPDATE listings
    SET
      title = ${listing.title},
      description = ${listing.description},
      trade = ${listing.trade},
      area = ${listing.area},
      price_guide = ${listing.priceGuide}
    WHERE listing_id = ${listingId}
    AND provider_id = ${providerId}
`;

module.exports = updateListing;
