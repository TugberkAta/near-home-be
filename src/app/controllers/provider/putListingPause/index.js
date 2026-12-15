const pauseListing = require("~root/actions/provider/pauseListing");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const putListingPauseSchema = require("./schemas/putListingPauseSchema");

const putListingPause = async (req, res) => {
  try {
    const { isPaused } = await validate(putListingPauseSchema, req.body);
    await pauseListing({
      listingId: req.params.listingId,
      providerId: req.user.userId,
      isPaused
    });
    res.send({ isPaused });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putListingPause;
