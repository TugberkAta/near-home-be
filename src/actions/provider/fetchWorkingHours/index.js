const selectWorkingHours = require("../queries/selectWorkingHours");

const fetchWorkingHours = async ({ providerId }) => ({
  workingHours: await selectWorkingHours({ providerId })
});

module.exports = fetchWorkingHours;
