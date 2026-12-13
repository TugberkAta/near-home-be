const insertTimeSlots = ({ submitQuery, listingId, timeSlots }) => submitQuery`
    INSERT INTO listing_time_slots (listing_id, weekday, opens_at, closes_at)
    VALUES ${timeSlots.map(slot => [
      listingId,
      slot.weekday,
      slot.opensAt,
      slot.closesAt
    ])}
`;

module.exports = insertTimeSlots;
