const yup = require("yup");
const { date, text, time } = require("../../../schemas/fields");

const postQuoteSchema = yup.object().shape({
  message: text(1000).required(),
  date: date().required(),
  startTime: time().required(),
  endTime: time()
    .required()
    .test("after-start", "must be after the start time", function isAfter(
      endTime
    ) {
      const { startTime } = this.parent;
      return !endTime || !startTime || endTime > startTime;
    })
});

module.exports = postQuoteSchema;
