const fetchOwnListings = require("~root/actions/provider/fetchOwnListings");
const handleAPIError = require("~root/utils/handleAPIError");

const getOwnListings = async (req, res) => {
  try {
    const { listings } = await fetchOwnListings({
      providerId: req.user.userId
    });
    res.send({ listings });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getOwnListings;
