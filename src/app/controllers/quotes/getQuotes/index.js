const fetchQuotes = require("~root/actions/quotes/fetchQuotes");
const { PAGE_SIZE } = require("~root/constants/moderation");
const { PROVIDER } = require("~root/constants/userTypes");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const getQuotesSchema = require("./schemas/getQuotesSchema");

const getQuotes = async (req, res) => {
  try {
    const query = await validate(getQuotesSchema, req.query);
    const { quotes, total } = await fetchQuotes({
      ...query,
      userId: req.user.userId,
      isProvider: req.user.userType === PROVIDER
    });
    res.send({ quotes, total, pageSize: PAGE_SIZE });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = getQuotes;
