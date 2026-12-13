const yup = require("yup");
const { TRADES } = require("~root/constants/trades");
const { text, weeklyHours } = require("../../schemas/fields");

const listingSchema = yup.object().shape({
  title: text(100).required(),
  description: text(2000).required(),
  trade: yup
    .string()
    .oneOf(TRADES)
    .required(),
  area: text(100).required(),
  priceGuide: text(100).required(),
  timeSlots: weeklyHours()
});

module.exports = listingSchema;
