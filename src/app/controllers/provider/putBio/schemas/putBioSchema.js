const yup = require("yup");
const { text } = require("../../../schemas/fields");

const putBioSchema = yup.object().shape({
  bio: text(1000).default("")
});

module.exports = putBioSchema;
