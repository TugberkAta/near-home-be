const { getInsertId } = require("~root/lib/database");

const insertListing = ({ submitQuery, providerId, listing }) => submitQuery`
    INSERT INTO listings (
      provider_id, title, description, trade, area, price_guide
    )
    VALUES (
      ${providerId},
      ${listing.title},
      ${listing.description},
      ${listing.trade},
      ${listing.area},
      ${listing.priceGuide}
    )
`;

module.exports = getInsertId(insertListing);
