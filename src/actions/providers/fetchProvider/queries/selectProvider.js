const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");
const ratingColumns = require("~root/actions/listings/queries/ratingColumns");

// FR-1.1: public, so phone and email are left out
const selectProvider = ({ providerId }) => submitQuery`
    SELECT
      users.user_id AS provider_id,
      CONCAT_WS(' ', users.first_name, users.last_name) AS name,
      COALESCE(users.bio, '') AS bio,
      users.created_at,
      ${ratingColumns()}
    FROM users
    JOIN user_types ON user_types.user_type_id = users.user_type_id
    WHERE users.user_id = ${providerId}
    AND users.suspended_at IS NULL
    AND user_types.user_type = 'provider'
`;

module.exports = getFirst(camelKeys(selectProvider));
