const { getFirst } = require("~root/lib/database");

// FR-2.3: two visits overlap when each starts before the other ends
const selectOverlap = ({
  submitQuery,
  providerId,
  startsAt,
  endsAt
}) => submitQuery`
    SELECT booking_id
    FROM bookings
    WHERE provider_id = ${providerId}
    AND status = 'confirmed'
    AND starts_at < ${endsAt}
    AND ends_at > ${startsAt}
    LIMIT 1
`;

module.exports = getFirst(selectOverlap, "booking_id");
