// Providers accept one quote at a time, so two can't both pass the overlap check
const lockProvider = ({ submitQuery, providerId }) => submitQuery`
    SELECT user_id FROM users WHERE user_id = ${providerId} FOR UPDATE
`;

module.exports = lockProvider;
