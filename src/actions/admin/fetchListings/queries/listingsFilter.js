const { sql } = require("~root/lib/database");
const isVisible = require("~root/actions/listings/queries/isVisible");

// "published" is what customers see; "hidden" is paused by its provider, or
// the provider is suspended. A null status matches every listing.
const listingsFilter = ({ search, status }) => sql`
    FROM listings
    JOIN users ON listings.provider_id = users.user_id
    WHERE CASE ${status}
      WHEN 'published' THEN ${isVisible()}
      WHEN 'unpublished' THEN listings.unpublished_at IS NOT NULL
      WHEN 'hidden' THEN listings.unpublished_at IS NULL AND NOT ${isVisible()}
      ELSE TRUE
    END
    AND LOCATE(
      ${search},
      CONCAT_WS(' ', title, area, first_name, last_name)
    ) > 0
`;

module.exports = listingsFilter;
