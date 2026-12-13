const declineQuote = require("~root/actions/quotes/declineQuote");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const putQuoteDeclineSchema = require("./schemas/putQuoteDeclineSchema");

const putQuoteDecline = async (req, res) => {
  try {
    const { message } = await validate(putQuoteDeclineSchema, req.body);
    await declineQuote({
      quoteId: req.params.quoteId,
      providerId: req.user.userId,
      message
    });
    res.send({});
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putQuoteDecline;
