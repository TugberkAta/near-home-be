const { submitQuery, camelKeys } = require("~root/lib/database");

// When a listing can be booked: its own weekly slots, cut down to the
// provider's working hours once those are set
const selectOpenSlots = ({ listingIds }) => submitQuery`
    SELECT
      slots.listing_id,
      slots.weekday,
      TIME_FORMAT(
        GREATEST(slots.opens_at, COALESCE(hours.opens_at, slots.opens_at)),
        '%H:%i'
      ) AS opens_at,
      TIME_FORMAT(
        LEAST(slots.closes_at, COALESCE(hours.closes_at, slots.closes_at)),
        '%H:%i'
      ) AS closes_at
    FROM listing_time_slots AS slots
    JOIN listings ON listings.listing_id = slots.listing_id
    LEFT JOIN working_hours AS hours
      ON hours.provider_id = listings.provider_id
      AND hours.weekday = slots.weekday
    WHERE slots.listing_id IN (${listingIds})
    AND (
      hours.provider_id IS NOT NULL
      OR NOT EXISTS (
        SELECT 1
        FROM working_hours
        WHERE working_hours.provider_id = listings.provider_id
      )
    )
    AND GREATEST(slots.opens_at, COALESCE(hours.opens_at, slots.opens_at))
      < LEAST(slots.closes_at, COALESCE(hours.closes_at, slots.closes_at))
    ORDER BY slots.weekday
`;

module.exports = camelKeys(selectOpenSlots);
