const deleteTimeSlots = ({ submitQuery, listingId }) => submitQuery`
    DELETE FROM listing_time_slots WHERE listing_id = ${listingId}
`;

module.exports = deleteTimeSlots;
