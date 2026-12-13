const fetchListing = require("~root/actions/listings/fetchListing");
const handleAPIError = require("~root/utils/handleAPIError");

const getListing = async (req, res) => {
  try {
    const { listing } = await fetchListing({ listingId: req.params.listingId });
    res.send({ listing });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getListing;
