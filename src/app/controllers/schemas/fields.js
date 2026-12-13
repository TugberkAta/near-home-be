const yup = require("yup");

// Fields shared by several requests
const page = () =>
  yup
    .number()
    .integer()
    .min(1)
    .max(100000)
    .default(1);

const optionalOneOf = values =>
  yup
    .string()
    .oneOf([...values, null])
    .nullable()
    .default(null);

const text = max =>
  yup
    .string()
    .trim()
    .max(max);

const isRealDate = value => {
  if (!value) return true;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const date = () =>
  yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "must be a date")
    .test("real-date", "must be a date", isRealDate);

const time = () =>
  yup.string().matches(/^([01]\d|2[0-3]):[0-5]\d$/, "must be a time");

// One window per weekday, 0 being Monday
const weeklyHours = () =>
  yup
    .array()
    .of(
      yup
        .object()
        .shape({
          weekday: yup
            .number()
            .integer()
            .min(0)
            .max(6)
            .required(),
          opensAt: time().required(),
          closesAt: time().required()
        })
        .test(
          "opens-first",
          "must open before it closes",
          ({ opensAt, closesAt }) => opensAt < closesAt
        )
    )
    .min(1, "needs at least one day")
    .test(
      "one-per-day",
      "can have each weekday once",
      days =>
        !days || new Set(days.map(day => day.weekday)).size === days.length
    )
    .required();

module.exports = { page, optionalOneOf, text, date, time, weeklyHours };
