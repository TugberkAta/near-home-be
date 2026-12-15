const { submitQuery, camelKeys } = require("~root/lib/database");
const { PAGE_SIZE } = require("~root/constants/moderation");
const usersFilter = require("./usersFilter");

const selectUsers = ({ page, ...filters }) => submitQuery`
    SELECT
      users.user_id,
      first_name,
      last_name,
      email,
      phone_number,
      user_type,
      suspended_at,
      created_at
    ${usersFilter(filters)}
    ORDER BY users.created_at DESC, users.user_id DESC
    LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
`;

module.exports = camelKeys(selectUsers);
