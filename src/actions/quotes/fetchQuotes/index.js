const countQuotes = require("./queries/countQuotes");
const selectQuotes = require("./queries/selectQuotes");

const fetchQuotes = async ({ page, ...filters }) => {
  const [quotes, total] = await Promise.all([
    selectQuotes({ page, ...filters }),
    countQuotes(filters)
  ]);

  return { quotes, total };
};

module.exports = fetchQuotes;
