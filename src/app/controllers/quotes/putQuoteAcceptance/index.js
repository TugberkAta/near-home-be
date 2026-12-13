const acceptQuote = require("~root/actions/quotes/acceptQuote");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const putQuoteAcceptanceSchema = require("./schemas/putQuoteAcceptanceSchema");

const putQuoteAcceptance = async (req, res) => {
  try {
    const { price, message } = await validate(
      putQuoteAcceptanceSchema,
      req.body
    );
    const { bookingId } = await acceptQuote({
      quoteId: Number(req.params.quoteId),
      providerId: req.user.userId,
      price,
      message
    });
    res.send({ bookingId });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = putQuoteAcceptance;
