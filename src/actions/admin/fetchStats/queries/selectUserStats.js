const { submitQuery, camelKeys } = require("~root/lib/database");

const selectUserStats = () => submitQuery`
    SELECT
      user_types.user_type,
      COUNT(users.user_id) AS total,
      COUNT(users.suspended_at) AS suspended,
      COUNT(
        IF(users.created_at >= NOW() - INTERVAL 30 DAY, 1, NULL)
      ) AS joined_last_30_days
    FROM user_types
    LEFT JOIN users ON users.user_type_id = user_types.user_type_id
    GROUP BY user_types.user_type_id, user_types.user_type
    ORDER BY user_types.user_type_id
`;

module.exports = camelKeys(selectUserStats);
