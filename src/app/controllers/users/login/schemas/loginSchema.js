const yup = require("yup");

const loginSchema = yup.object().shape({
  email: yup
    .string()
    .required()
    .label("Email")
    .typeError("Email must be a string."),
  password: yup
    .string()
    .required()
    .label("Password")
    .typeError("Password must be a string.")
});

module.exports = loginSchema;
