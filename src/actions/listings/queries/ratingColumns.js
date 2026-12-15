const { sql } = require("~root/lib/database");

// FR-3.2: always computed from the reviews. Needs `users` as the provider;
// adding 0E0 makes the driver return a number instead of a string.
const ratingColumns = () => sql`
    (
      SELECT ROUND(AVG(rating), 1) + 0E0
      FROM reviews
      JOIN bookings ON bookings.booking_id = reviews.booking_id
      WHERE bookings.provider_id = users.user_id
    ) AS average_rating,
    (
      SELECT COUNT(*)
      FROM reviews
      JOIN bookings ON bookings.booking_id = reviews.booking_id
      WHERE bookings.provider_id = users.user_id
    ) AS review_count
`;

module.exports = ratingColumns;
