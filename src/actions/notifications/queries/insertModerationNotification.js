// Tells a provider that a moderator changed their listing, without naming them
const insertModerationNotification = ({
  submitQuery,
  listingId,
  providerId,
  type
}) => submitQuery`
    INSERT INTO notifications (user_id, type, listing_id)
    VALUES (${providerId}, ${type}, ${listingId})
`;

module.exports = insertModerationNotification;
