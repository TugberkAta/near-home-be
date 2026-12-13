const fetchListings = require("~root/actions/admin/fetchListings");
const { PAGE_SIZE } = require("~root/constants/moderation");
const handleAPIError = require("~root/utils/handleAPIError");
const getListingsSchema = require("./schemas/getListingsSchema");

const getListings = async (req, res) => {
  try {
    const query = await getListingsSchema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });
    const { listings, total } = await fetchListings(query);
    res.send({ listings, total, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getListings;
