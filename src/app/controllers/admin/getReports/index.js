const fetchReports = require("~root/actions/admin/fetchReports");
const { PAGE_SIZE } = require("~root/constants/moderation");
const handleAPIError = require("~root/utils/handleAPIError");
const getReportsSchema = require("./schemas/getReportsSchema");

const getReports = async (req, res) => {
  try {
    const query = await getReportsSchema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });
    const { reports, total } = await fetchReports(query);
    res.send({ reports, total, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getReports;
