const yup = require("yup");

const putListingPauseSchema = yup.object().shape({
  isPaused: yup.boolean().required()
});

module.exports = putListingPauseSchema;
