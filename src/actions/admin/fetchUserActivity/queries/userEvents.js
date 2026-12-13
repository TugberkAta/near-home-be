const { sql } = require("~root/lib/database");

// Everything this user did that the records keep a time for. Each event has a
// type, the listing it concerns and when it happened.
const userEvents = ({ userId }) => sql`
    SELECT 'listing_created' AS type, listing_id, created_at AS occurred_at
    FROM listings
    WHERE provider_id = ${userId}

    UNION ALL
    SELECT 'quote_requested', listing_id, created_at
    FROM quotes
    WHERE customer_id = ${userId}

    UNION ALL
    SELECT
      IF(quotes.status = 'accepted', 'quote_accepted', 'quote_declined'),
      quotes.listing_id,
      quotes.answered_at
    FROM quotes
    JOIN listings ON listings.listing_id = quotes.listing_id
    WHERE listings.provider_id = ${userId}
    AND quotes.answered_at IS NOT NULL

    UNION ALL
    SELECT
      IF(bookings.status = 'completed', 'booking_completed', 'booking_cancelled'),
      quotes.listing_id,
      bookings.closed_at
    FROM bookings
    JOIN quotes ON quotes.quote_id = bookings.quote_id
    WHERE (bookings.status = 'completed' AND bookings.provider_id = ${userId})
    OR (bookings.status = 'cancelled' AND bookings.cancelled_by = ${userId})

    UNION ALL
    SELECT 'review_written', quotes.listing_id, reviews.created_at
    FROM reviews
    JOIN bookings ON bookings.booking_id = reviews.booking_id
    JOIN quotes ON quotes.quote_id = bookings.quote_id
    WHERE bookings.customer_id = ${userId}

    UNION ALL
    SELECT 'listing_reported', listing_id, created_at
    FROM listing_reports
    WHERE reporter_id = ${userId}

    UNION ALL
    SELECT
      IF(status = 'dismissed', 'report_dismissed', 'report_actioned'),
      listing_id,
      resolved_at
    FROM listing_reports
    WHERE resolved_by = ${userId}
`;

module.exports = userEvents;
