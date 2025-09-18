const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendAppointmentConfirmation = async (user, appointment) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: "Appointment Confirmation - Jalaram Tailor",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Appointment Confirmation</h2>
        <p>Dear ${user.name},</p>
        <p>Your appointment has been successfully booked!</p>
        
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>Appointment Details:</h3>
          <p><strong>Service:</strong> ${appointment.service}</p>
          <p><strong>Date:</strong> ${new Date(
            appointment.date
          ).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${appointment.timeSlot}</p>
          <p><strong>Status:</strong> ${appointment.status}</p>
          ${
            appointment.description
              ? `<p><strong>Description:</strong> ${appointment.description}</p>`
              : ""
          }
        </div>
        
        <p>Please arrive 10 minutes before your scheduled time.</p>
        <p>If you need to reschedule or cancel, please contact us as soon as possible.</p>
        
        <p>Thank you for choosing Jalaram Tailor!</p>
        <p>Best regards,<br>Jalaram Tailor Team</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Appointment confirmation email sent");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const sendAppointmentUpdate = async (user, appointment, updateType) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: `Appointment ${updateType} - Jalaram Tailor`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Appointment ${updateType}</h2>
        <p>Dear ${user.name},</p>
        <p>Your appointment has been ${updateType.toLowerCase()}.</p>
        
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>Appointment Details:</h3>
          <p><strong>Service:</strong> ${appointment.service}</p>
          <p><strong>Date:</strong> ${new Date(
            appointment.date
          ).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${appointment.timeSlot}</p>
          <p><strong>Status:</strong> ${appointment.status}</p>
        </div>
        
        <p>If you have any questions, please don't hesitate to contact us.</p>
        
        <p>Thank you,<br>Jalaram Tailor Team</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Appointment ${updateType} email sent`);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

module.exports = {
  sendAppointmentConfirmation,
  sendAppointmentUpdate,
};
