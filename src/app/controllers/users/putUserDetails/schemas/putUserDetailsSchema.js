const yup = require("yup");

// formatting characters are allowed, but there must be 7 to 15 digits
const isPhoneNumber = value =>
  !value ||
  (/^\+?[\d\s()-]+$/.test(value) &&
    /^\d{7,15}$/.test(value.replace(/\D/g, "")));

const putUserDetailsSchema = yup.object().shape({
  firstName: yup
    .string()
    .trim()
    .required()
    .max(50)
    .label("First Name"),
  lastName: yup
    .string()
    .trim()
    .required()
    .max(50)
    .label("Last Name"),
  phoneNumber: yup
    .string()
    .trim()
    .nullable()
    .max(20)
    .label("Phone")
    .test("isPhoneNumber", "Phone must be a valid number.", isPhoneNumber),
  password: yup
    .string()
    .min(8)
    .label("Password")
});

module.exports = putUserDetailsSchema;
