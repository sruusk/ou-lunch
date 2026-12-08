export default defineTask({
  meta: {
    name: 'updateMenu',
    description: 'Update menus for restaurants',
  },
  async run() {
    console.log('Updating menus');
    // Each provider is synced independently so one failing source does not
    // block the others; failures are reported per provider.
    const results = await Promise.allSettled([
      syncProvider(jamixProvider),
      syncProvider(powerestaProvider),
      syncProvider(compassProvider),
      syncProvider(sodexoProvider),
    ]);
    const failed = results.filter(r => r.status === 'rejected');
    if (failed.length) {
      console.error(`${failed.length} provider(s) failed to update`, failed.map(r => (r as PromiseRejectedResult).reason));
      return { result: `Updated with ${failed.length} provider failure(s)` };
    }
    return { result: 'Successfully updated menus' };
  },
});
