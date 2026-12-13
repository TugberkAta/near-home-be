const fetchProvider = require("~root/actions/providers/fetchProvider");
const handleAPIError = require("~root/utils/handleAPIError");

const getProvider = async (req, res) => {
  try {
    const { provider } = await fetchProvider({
      providerId: req.params.providerId
    });
    res.send({ provider });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getProvider;
