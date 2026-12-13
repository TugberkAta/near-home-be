const searchListings = require("~root/actions/listings/searchListings");
const { PAGE_SIZE } = require("~root/constants/moderation");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const getListingsSchema = require("./schemas/getListingsSchema");

const getListings = async (req, res) => {
  try {
    const query = await validate(getListingsSchema, req.query);
    const { listings, total } = await searchListings(query);
    res.send({ listings, total, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getListings;
