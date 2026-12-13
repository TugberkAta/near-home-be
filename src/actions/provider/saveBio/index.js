const updateBio = require("./queries/updateBio");

const saveBio = async ({ providerId, bio }) => {
  await updateBio({ providerId, bio });
};

module.exports = saveBio;
