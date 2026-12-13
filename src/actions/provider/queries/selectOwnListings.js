const { submitQuery, camelKeys } = require("~root/lib/database");

const selectOwnListings = ({ providerId }) => submitQuery`
    SELECT
      listing_id,
      title,
      description,
      trade,
      area,
      price_guide,
      paused_at,
      unpublished_at
    FROM listings
    WHERE provider_id = ${providerId}
    ORDER BY listing_id DESC
`;

module.exports = camelKeys(selectOwnListings);
