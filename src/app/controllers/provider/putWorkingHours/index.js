const saveWorkingHours = require("~root/actions/provider/saveWorkingHours");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const putWorkingHoursSchema = require("./schemas/putWorkingHoursSchema");

const putWorkingHours = async (req, res) => {
  try {
    const { workingHours } = await validate(putWorkingHoursSchema, req.body);
    await saveWorkingHours({ providerId: req.user.userId, workingHours });
    res.send({ workingHours });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putWorkingHours;
