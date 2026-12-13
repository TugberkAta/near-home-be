const insertWorkingHours = ({
  submitQuery,
  providerId,
  workingHours
}) => submitQuery`
    INSERT INTO working_hours (provider_id, weekday, opens_at, closes_at)
    VALUES ${workingHours.map(hours => [
      providerId,
      hours.weekday,
      hours.opensAt,
      hours.closesAt
    ])}
`;

module.exports = insertWorkingHours;
