const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");

// Public, so reviewers are shown by first name only
const selectProviderReviews = ({ providerId }) => submitQuery`
    SELECT
      reviews.review_id,
      reviews.rating,
      reviews.comment,
      reviews.created_at,
      users.first_name AS customer_name,
      listings.title AS listing_title
    FROM reviews
    JOIN bookings ON bookings.booking_id = reviews.booking_id
    JOIN quotes ON quotes.quote_id = bookings.quote_id
    JOIN listings ON listings.listing_id = quotes.listing_id
    JOIN users ON users.user_id = bookings.customer_id
    WHERE bookings.provider_id = ${providerId}
    ORDER BY reviews.review_id DESC
    LIMIT ${PAGE_SIZE}
`;

module.exports = camelKeys(selectProviderReviews);
