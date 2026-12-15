const { submitQuery, camelKeys } = require("~root/lib/database");
const { BOOKINGS_PAGE_SIZE } = require("~root/constants/bookings");
const bookingsFilter = require("./bookingsFilter");

// FR-1.1: each side gets the other's contact details, unless it was cancelled
const selectBookings = ({ page, ...filters }) => submitQuery`
    SELECT
      bookings.booking_id,
      bookings.provider_id,
      listings.title AS listing_title,
      CONCAT_WS(' ', providers.first_name, providers.last_name)
        AS provider_name,
      CONCAT_WS(' ', customers.first_name, customers.last_name)
        AS customer_name,
      IF(
        bookings.status = 'cancelled',
        NULL,
        IF(${filters.isProvider}, customers.email, providers.email)
      ) AS contact_email,
      IF(
        bookings.status = 'cancelled',
        NULL,
        IF(${
          filters.isProvider
        }, customers.phone_number, providers.phone_number)
      ) AS contact_phone,
      bookings.starts_at,
      bookings.ends_at,
      bookings.status,
      IF(
        bookings.cancelled_by = bookings.provider_id, 'provider', 'customer'
      ) AS cancelled_by,
      quotes.message,
      quotes.price + 0E0 AS price,
      COALESCE(quotes.provider_message, '') AS provider_message,
      reviews.rating,
      reviews.comment
    ${bookingsFilter(filters)}
    ORDER BY bookings.starts_at DESC, bookings.booking_id DESC
    LIMIT ${BOOKINGS_PAGE_SIZE} OFFSET ${(page - 1) * BOOKINGS_PAGE_SIZE}
`;

module.exports = camelKeys(selectBookings);
