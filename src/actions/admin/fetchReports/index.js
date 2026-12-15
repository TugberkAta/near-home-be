const countReports = require("./queries/countReports");
const selectReports = require("./queries/selectReports");

const fetchReports = async ({ page, status }) => {
  const [reports, total] = await Promise.all([
    selectReports({ page, status }),
    countReports({ status })
  ]);

  return { reports, total };
};

module.exports = fetchReports;
