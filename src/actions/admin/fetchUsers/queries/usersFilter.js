const { sql } = require("~root/lib/database");

// A null filter matches every row
const usersFilter = ({ search, role, status }) => sql`
    FROM users
    JOIN user_types ON users.user_type_id = user_types.user_type_id
    WHERE (${role} IS NULL OR user_type = ${role})
    AND (${status} IS NULL OR (suspended_at IS NOT NULL) = ${status ===
  "suspended"})
    AND LOCATE(${search}, CONCAT_WS(' ', first_name, last_name, email, phone_number)) > 0
`;

module.exports = usersFilter;
