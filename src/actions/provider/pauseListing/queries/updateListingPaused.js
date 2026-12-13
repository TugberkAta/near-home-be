const { submitQuery } = require("~root/lib/database");

const updateListingPaused = ({
  providerId,
  listingId,
  isPaused
}) => submitQuery`
    UPDATE listings
    SET paused_at = IF(${isPaused}, NOW(), NULL)
    WHERE listing_id = ${listingId}
    AND provider_id = ${providerId}
`;

module.exports = updateListingPaused;
