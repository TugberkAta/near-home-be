const quotesRepository = require("~root/lib/repositories/quotes");

const fetchQuotes = async ({ page, ...filters }) => {
  const [quotes, total] = await Promise.all([
    quotesRepository.list({ page, ...filters }),
    quotesRepository.countList(filters)
  ]);

  return { quotes, total };
};

module.exports = fetchQuotes;
