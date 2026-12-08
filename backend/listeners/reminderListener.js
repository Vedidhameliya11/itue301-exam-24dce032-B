const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", (appointment) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointment.appointmentNo}`);
    setTimeout(() => {
      try {
        console.log(`[REMINDER] done ${new Date().toISOString()} ${appointment.appointmentNo}`);
      } catch (error) {
        console.error("[REMINDER] listener failed.", error);
      }
    }, 2000);
  } catch (error) {
    console.error("[REMINDER] listener failed.", error);
  }
});
