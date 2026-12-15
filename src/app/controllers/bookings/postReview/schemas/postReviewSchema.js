const yup = require("yup");
const { text } = require("../../../schemas/fields");

const postReviewSchema = yup.object().shape({
  rating: yup
    .number()
    .integer()
    .min(1)
    .max(5)
    .required(),
  comment: text(1000).default("")
});

module.exports = postReviewSchema;
