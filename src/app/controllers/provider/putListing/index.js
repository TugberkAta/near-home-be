const saveListing = require("~root/actions/provider/saveListing");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const listingSchema = require("../schemas/listingSchema");

const putListing = async (req, res) => {
  try {
    const listing = await validate(listingSchema, req.body);
    const { listingId } = await saveListing({
      ...listing,
      listingId: Number(req.params.listingId),
      providerId: req.user.userId
    });
    res.send({ listingId });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putListing;
