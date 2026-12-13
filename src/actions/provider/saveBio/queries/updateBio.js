const { submitQuery } = require("~root/lib/database");

const updateBio = ({ providerId, bio }) => submitQuery`
    UPDATE users SET bio = ${bio} WHERE user_id = ${providerId}
`;

module.exports = updateBio;
