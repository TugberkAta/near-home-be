const updateReportDismissed = require("./queries/updateReportDismissed");

const dismissReport = async ({ reportId, moderatorId }) => {
  const { affectedRows } = await updateReportDismissed({
    reportId,
    moderatorId
  });

  return { isFound: affectedRows > 0 };
};

module.exports = dismissReport;
