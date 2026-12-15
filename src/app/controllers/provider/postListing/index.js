const saveListing = require("~root/actions/provider/saveListing");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const listingSchema = require("../schemas/listingSchema");

const postListing = async (req, res) => {
  try {
    const listing = await validate(listingSchema, req.body);
    const { listingId } = await saveListing({
      ...listing,
      providerId: req.user.userId
    });
    res.status(201).send({ listingId });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = postListing;
