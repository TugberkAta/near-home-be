const addSlots = require("~root/actions/listings/addSlots");
const selectWorkingHours = require("~root/actions/provider/queries/selectWorkingHours");
const listingsRepository = require("~root/lib/repositories/listings");
const { NotFoundError } = require("~root/utils/errors");
const selectProvider = require("./queries/selectProvider");
const selectProviderReviews = require("./queries/selectProviderReviews");

const fetchProvider = async ({ providerId }) => {
  const provider = await selectProvider({ providerId });
  if (!provider) throw new NotFoundError();

  const [listings, reviews, workingHours] = await Promise.all([
    listingsRepository.listVisibleByProvider({ providerId }),
    selectProviderReviews({ providerId }),
    selectWorkingHours({ providerId })
  ]);

  return {
    provider: {
      ...provider,
      workingHours,
      reviews,
      listings: await addSlots(listings, listingsRepository.listOpenSlots)
    }
  };
};

module.exports = fetchProvider;
