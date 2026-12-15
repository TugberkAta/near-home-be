const yup = require("yup");
const { weeklyHours } = require("../../../schemas/fields");

const putWorkingHoursSchema = yup.object().shape({
  workingHours: weeklyHours()
});

module.exports = putWorkingHoursSchema;
