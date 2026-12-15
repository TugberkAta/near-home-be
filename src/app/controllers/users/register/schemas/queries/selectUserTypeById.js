const { submitQuery, getFirst } = require("~root/lib/database");

const selectUserTypeById = ({ userTypeId }) => submitQuery`
    SELECT user_type
    FROM user_types
    WHERE user_type_id = ${userTypeId}
`;

module.exports = getFirst(selectUserTypeById, "user_type");
