const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const reportsFilter = require("./reportsFilter");

const selectReports = ({ page, ...filters }) => submitQuery`
    SELECT
      listing_report_id,
      listing_reports.listing_id,
      title AS listing_title,
      description AS listing_description,
      unpublished_at,
      reason,
      status,
      listing_reports.created_at,
      CONCAT_WS(' ', providers.first_name, providers.last_name)
        AS provider_name,
      CONCAT_WS(' ', reporters.first_name, reporters.last_name)
        AS reporter_name,
      resolved_at,
      CONCAT_WS(' ', resolvers.first_name, resolvers.last_name)
        AS resolver_name
    ${reportsFilter(filters)}
    ORDER BY listing_reports.created_at DESC, listing_report_id DESC
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectReports);
