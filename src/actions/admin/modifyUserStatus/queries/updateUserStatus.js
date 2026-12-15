const { submitQuery } = require("~root/lib/database");

const updateUserStatus = ({ userId, status }) => submitQuery`
    UPDATE users
    SET suspended_at = IF(
      ${status === "suspended"},
      COALESCE(suspended_at, NOW()),
      NULL
    )
    WHERE user_id = ${userId}
`;

module.exports = updateUserStatus;
