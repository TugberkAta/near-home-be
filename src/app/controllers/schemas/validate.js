// Returns the trimmed values without unknown keys, or throws every error
const validate = (schema, values) =>
  schema.validate(values, { abortEarly: false, stripUnknown: true });

module.exports = validate;
