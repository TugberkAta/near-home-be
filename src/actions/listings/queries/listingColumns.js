const { sql } = require("~root/lib/database");
const ratingColumns = require("./ratingColumns");

const listingColumns = () => sql`
    listings.listing_id,
    listings.provider_id,
    listings.title,
    listings.description,
    listings.trade,
    listings.area,
    listings.price_guide,
    CONCAT_WS(' ', users.first_name, users.last_name) AS provider_name,
    ${ratingColumns()}
`;

module.exports = listingColumns;
