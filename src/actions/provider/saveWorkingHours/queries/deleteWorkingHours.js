const deleteWorkingHours = ({ submitQuery, providerId }) => submitQuery`
    DELETE FROM working_hours WHERE provider_id = ${providerId}
`;

module.exports = deleteWorkingHours;
