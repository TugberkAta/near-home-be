const fetchWorkingHours = require("~root/actions/provider/fetchWorkingHours");
const handleAPIError = require("~root/utils/handleAPIError");

const getWorkingHours = async (req, res) => {
  try {
    const { workingHours } = await fetchWorkingHours({
      providerId: req.user.userId
    });
    res.send({ workingHours });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getWorkingHours;
