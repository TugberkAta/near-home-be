const dismissReport = require("~root/actions/admin/dismissReport");
const { NOT_FOUND } = require("~root/constants/HttpStatusCodes");
const handleAPIError = require("~root/utils/handleAPIError");

const putReportDismissal = async (req, res) => {
  const { reportId } = req.params;

  try {
    const { isFound } = await dismissReport({
      reportId,
      moderatorId: req.user.userId
    });
    if (!isFound) {
      res.sendStatus(NOT_FOUND);
      return;
    }
    res.send({ reportId: Number(reportId) });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putReportDismissal;
