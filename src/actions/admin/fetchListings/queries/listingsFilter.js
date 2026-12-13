const { sql } = require("~root/lib/database");

// A null filter matches every row
const listingsFilter = ({ search, status }) => sql`
    FROM listings
    JOIN users ON listings.provider_id = users.user_id
    WHERE (${status} IS NULL OR (unpublished_at IS NOT NULL) = ${status ===
  "unpublished"})
    AND LOCATE(
      ${search},
      CONCAT_WS(' ', title, area, first_name, last_name)
    ) > 0
`;

module.exports = listingsFilter;
