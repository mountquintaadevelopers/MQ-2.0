/**
 * Search pages folded into a stronger page (Dec 2026). Google showed up to 11 of our pages for one search
 * ("farm plots in hosur") and ranked none of them well - near-identical pages split the signals. Each address
 * on the left is no longer built: next.config.mjs sends it to the page on the right (308, permanent), and
 * pseo/build.js gives that page the merged page's questions. Add a line here to merge another; delete one to
 * bring a page back.
 */
export const MERGED = {
  // managed farmland near Bangalore
  '/farmland/managed-farmland-near-bangalore': '/farmland/best-managed-farmland-near-bangalore',
  // farm plots for investment
  '/farmland/farmland-investment-near-bangalore': '/farmland/farm-plots-near-bangalore-for-investment',
  '/farmland/pre-launch-farm-plots-near-bangalore': '/farmland/farm-plots-near-bangalore-for-investment',
  // farmhouse plots
  '/farmland/weekend-farmhouse-plots-near-bangalore': '/farmland/farmhouse-plots-for-sale-near-bangalore',
  // weekend homes
  '/farmland/second-home-near-bangalore': '/farmland/weekend-home-plots-near-bangalore',
  '/farmland/holiday-home-plots-near-bangalore': '/farmland/weekend-home-plots-near-bangalore',
  // farm plots in Hosur - the Hosur page
  '/farmland/buy-farmland-near-hosur': '/farmland-near/hosur',
  '/farmland/low-budget-farm-land-near-hosur': '/farmland-near/hosur',
  '/farmland/managed-farmland-near-hosur': '/farmland-near/hosur',
  // villa plots in Hosur
  '/farmland/holiday-villa-plots-hosur': '/farmland/villa-plots-near-hosur',
  '/farmland/weekend-home-near-hosur': '/farmland/villa-plots-near-hosur',
  // Airbnb and rental income
  '/farmland/airbnb-villa-near-bangalore': '/farmland/farmhouse-for-airbnb-near-bangalore',
  '/farmland/villa-plots-for-rental-income': '/farmland/farmhouse-for-airbnb-near-bangalore',
  '/farmland/rental-villa-plots-near-bangalore': '/farmland/farmhouse-for-airbnb-near-bangalore',
  '/farmland/homestay-business-plots-near-bangalore': '/farmland/farmhouse-for-airbnb-near-bangalore',
  // near me
  '/farmland/farm-plots-for-sale-near-me': '/farmland/farmland-near-me',
  '/farmland/plots-for-sale-near-me': '/farmland/farmland-near-me',
}
