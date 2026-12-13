const addSlots = require("~root/actions/listings/addSlots");
const selectOpenSlots = require("~root/actions/listings/queries/selectOpenSlots");
const selectWorkingHours = require("~root/actions/provider/queries/selectWorkingHours");
const { NotFoundError } = require("~root/utils/errors");
const selectProvider = require("./queries/selectProvider");
const selectProviderListings = require("./queries/selectProviderListings");
const selectProviderReviews = require("./queries/selectProviderReviews");

const fetchProvider = async ({ providerId }) => {
  const provider = await selectProvider({ providerId });
  if (!provider) throw new NotFoundError();

  const [listings, reviews, workingHours] = await Promise.all([
    selectProviderListings({ providerId }),
    selectProviderReviews({ providerId }),
    selectWorkingHours({ providerId })
  ]);

  return {
    provider: {
      ...provider,
      workingHours,
      reviews,
      listings: await addSlots(listings, selectOpenSlots)
    }
  };
};

module.exports = fetchProvider;
