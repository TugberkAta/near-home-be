const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const userEvents = require("./userEvents");

const selectUserActivity = ({ userId, page }) => submitQuery`
    SELECT
      events.type,
      listings.title AS listing_title,
      events.occurred_at
    FROM (${userEvents({ userId })}) AS events
    JOIN listings ON listings.listing_id = events.listing_id
    ORDER BY events.occurred_at DESC, events.type, events.listing_id
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectUserActivity);
