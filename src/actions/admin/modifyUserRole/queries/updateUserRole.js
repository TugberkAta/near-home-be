const { submitQuery } = require("~root/lib/database");

const updateUserRole = ({ userId, role }) => submitQuery`
    UPDATE users
    SET user_type_id = (
      SELECT user_type_id FROM user_types WHERE user_type = ${role}
    )
    WHERE user_id = ${userId}
`;

module.exports = updateUserRole;
