// Adds each listing's weekly slots, read with the given query
const addSlots = async (listings, selectSlots) => {
  if (listings.length === 0) return [];

  const slots = await selectSlots({
    listingIds: listings.map(listing => listing.listingId)
  });

  return listings.map(listing => ({
    ...listing,
    timeSlots: slots
      .filter(slot => slot.listingId === listing.listingId)
      .map(({ weekday, opensAt, closesAt }) => ({ weekday, opensAt, closesAt }))
  }));
};

module.exports = addSlots;
