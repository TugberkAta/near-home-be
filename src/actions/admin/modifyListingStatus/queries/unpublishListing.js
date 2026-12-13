const { submitQuery } = require("~root/lib/database");

// One statement, so hiding a listing and closing its open reports can't be
// half done
const unpublishListing = ({ listingId, moderatorId }) => submitQuery`
    UPDATE listings
    LEFT JOIN listing_reports
      ON listing_reports.listing_id = listings.listing_id
      AND listing_reports.status = 'open'
    SET
      listings.unpublished_at = COALESCE(listings.unpublished_at, NOW()),
      listing_reports.status = 'actioned',
      listing_reports.resolved_by = ${moderatorId},
      listing_reports.resolved_at = NOW()
    WHERE listings.listing_id = ${listingId}
`;

module.exports = unpublishListing;
