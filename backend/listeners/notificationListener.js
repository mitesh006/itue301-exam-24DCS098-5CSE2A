const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity} email=${email || 'N/A'}`
    );

    // Simulated 2-second SMS notification dispatch
    await delay(2000);

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity} email=${email || 'N/A'}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} ${err.message}`);
  }
});
