const modifyListingStatus = require("~root/actions/admin/modifyListingStatus");
const { NOT_FOUND } = require("~root/constants/HttpStatusCodes");
const handleAPIError = require("~root/utils/handleAPIError");
const putListingStatusSchema = require("./schemas/putListingStatusSchema");

const putListingStatus = async (req, res) => {
  const { listingId } = req.params;

  try {
    const { status } = await putListingStatusSchema.validate(req.body);
    const { isFound } = await modifyListingStatus({
      listingId,
      status,
      moderatorId: req.user.userId
    });
    if (!isFound) {
      res.sendStatus(NOT_FOUND);
      return;
    }
    res.send({ listingId: Number(listingId), status });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putListingStatus;
