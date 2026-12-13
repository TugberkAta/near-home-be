const requestQuote = require("~root/actions/quotes/requestQuote");
const handleAPIError = require("~root/utils/handleAPIError");
const validate = require("../../schemas/validate");
const postQuoteSchema = require("./schemas/postQuoteSchema");

const postQuote = async (req, res) => {
  try {
    const quote = await validate(postQuoteSchema, req.body);
    const { quoteId } = await requestQuote({
      ...quote,
      listingId: req.params.listingId,
      customerId: req.user.userId
    });
    res.status(201).send({ quoteId });
  } catch (err) {
    handleAPIError(res, err);
  }
};

module.exports = postQuote;
