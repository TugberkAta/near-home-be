const saveBio = require("~root/actions/provider/saveBio");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const putBioSchema = require("./schemas/putBioSchema");

const putBio = async (req, res) => {
  try {
    const { bio } = await validate(putBioSchema, req.body);
    await saveBio({ providerId: req.user.userId, bio });
    res.send({ bio });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putBio;
