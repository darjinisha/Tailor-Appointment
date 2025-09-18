const twilio = require("twilio");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const sendAppointmentConfirmationSMS = async (phoneNumber, appointment) => {
  const message = `Your appointment for ${appointment.service} on ${new Date(
    appointment.date
  ).toLocaleDateString()} at ${
    appointment.timeSlot
  } has been confirmed. Please arrive 10 minutes early.`;

  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });
    console.log("Appointment confirmation SMS sent");
  } catch (error) {
    console.error("Error sending SMS:", error);
  }
};

const sendAppointmentReminderSMS = async (phoneNumber, appointment) => {
  const message = `Reminder: Your appointment for ${appointment.service} is tomorrow at ${appointment.timeSlot}. Please arrive 10 minutes early.`;

  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });
    console.log("Appointment reminder SMS sent");
  } catch (error) {
    console.error("Error sending SMS:", error);
  }
};

const sendAppointmentUpdateSMS = async (
  phoneNumber,
  appointment,
  updateType
) => {
  const message = `Your appointment for ${appointment.service} on ${new Date(
    appointment.date
  ).toLocaleDateString()} at ${
    appointment.timeSlot
  } has been ${updateType.toLowerCase()}.`;

  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });
    console.log(`Appointment ${updateType} SMS sent`);
  } catch (error) {
    console.error("Error sending SMS:", error);
  }
};

module.exports = {
  sendAppointmentConfirmationSMS,
  sendAppointmentReminderSMS,
  sendAppointmentUpdateSMS,
};
