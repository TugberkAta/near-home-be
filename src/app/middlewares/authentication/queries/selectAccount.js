const { submitQuery, camelKeys, getFirst } = require("~root/lib/database");

const selectAccount = ({ userId }) => submitQuery`
    SELECT
      user_type,
      suspended_at
    FROM users
    LEFT JOIN user_types ON users.user_type_id = user_types.user_type_id
    WHERE users.user_id = ${userId}
`;

module.exports = getFirst(camelKeys(selectAccount));
