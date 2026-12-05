/**
 * LAYER    shared/lib
 * ROLE     Leaves the single-page app for another origin (Stripe Checkout / portal, task 012). One indirection so
 *          tests can replace the full-page navigation, which jsdom does not implement.
 */
export const browserNavigation = {
  assign(url: string): void {
    window.location.assign(url);
  },
};
