const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");

const selectUser = ({ userId }) => submitQuery`
    SELECT
      users.user_id,
      users.first_name,
      users.last_name,
      users.email,
      users.phone_number,
      user_types.user_type,
      users.suspended_at,
      users.created_at
    FROM users
    JOIN user_types ON user_types.user_type_id = users.user_type_id
    WHERE users.user_id = ${userId}
`;

module.exports = getFirst(camelKeys(selectUser));
