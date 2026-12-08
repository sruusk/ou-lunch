export default defineTask({
  meta: {
    name: 'updateHours',
    description: 'Update opening hours for restaurants',
  },
  async run() {
    console.log('Updating non-normal opening hours');
    const restaurants = await getMenus({});
    const results = await Promise.allSettled(
      restaurants.filter(r => r.openingHours?.length).map(updateOpeningHours),
    );
    const failed = results.filter(r => r.status === 'rejected');
    if (failed.length) {
      console.error(`${failed.length} restaurant(s) failed to update opening hours`, failed.map(r => (r as PromiseRejectedResult).reason));
    }
    return { result: `Successfully updated non-normal opening hours (${failed.length} failure(s))` };
  },
});
