const fetchStats = require("~root/actions/admin/fetchStats");
const handleAPIError = require("~root/utils/handleAPIError");

const getStats = async (req, res) => {
  try {
    const { stats } = await fetchStats();
    res.send({ stats });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getStats;
