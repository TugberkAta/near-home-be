const { ADMIN, SUPER_ADMIN } = require("~root/constants/userTypes");

// Tells every moderator about a newly reported listing
const insertReportNotifications = ({
  submitQuery,
  listingId,
  reporterId
}) => submitQuery`
    INSERT INTO notifications (user_id, actor_id, type, listing_id)
    SELECT users.user_id, ${reporterId}, 'listing_reported', ${listingId}
    FROM users
    JOIN user_types ON user_types.user_type_id = users.user_type_id
    WHERE user_types.user_type IN (${ADMIN}, ${SUPER_ADMIN})
    AND users.suspended_at IS NULL
    AND users.user_id <> ${reporterId}
`;

module.exports = insertReportNotifications;
