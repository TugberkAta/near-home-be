const { submitQuery } = require("~root/lib/database");

// Inserts nothing while this user's earlier report is still open
const insertReport = ({ listingId, reporterId, reason }) => submitQuery`
    INSERT INTO listing_reports (listing_id, reporter_id, reason)
    SELECT listings.listing_id, ${reporterId}, ${reason}
    FROM listings
    WHERE listings.listing_id = ${listingId}
    AND NOT EXISTS (
      SELECT 1
      FROM listing_reports
      WHERE listing_reports.listing_id = ${listingId}
      AND listing_reports.reporter_id = ${reporterId}
      AND listing_reports.status = 'open'
    )
`;

module.exports = insertReport;
