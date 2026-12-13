const reportListing = require("~root/actions/listings/reportListing");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const postReportSchema = require("./schemas/postReportSchema");

const postReport = async (req, res) => {
  try {
    const { reason } = await validate(postReportSchema, req.body);
    await reportListing({
      listingId: req.params.listingId,
      reporterId: req.user.userId,
      reason
    });
    res.status(201).send({});
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = postReport;
