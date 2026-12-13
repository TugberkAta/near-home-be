const { sql } = require("~root/lib/database");

// A null filter matches every row
const reportsFilter = ({ status }) => sql`
    FROM listing_reports
    JOIN listings ON listing_reports.listing_id = listings.listing_id
    JOIN users AS providers ON listings.provider_id = providers.user_id
    JOIN users AS reporters ON listing_reports.reporter_id = reporters.user_id
    LEFT JOIN users AS resolvers
      ON listing_reports.resolved_by = resolvers.user_id
    WHERE (${status} IS NULL OR status = ${status})
`;

module.exports = reportsFilter;
