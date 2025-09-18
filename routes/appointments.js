const express = require("express");
const { check, validationResult } = require("express-validator");
const Appointment = require("../models/Appointment");
const TimeSlot = require("../models/TimeSlot");
const User = require("../models/User");
const { auth } = require("../middleware/auth");
const {
  sendAppointmentConfirmation,
  sendAppointmentUpdate,
} = require("../utils/emailService");
const {
  sendAppointmentConfirmationSMS,
  sendAppointmentUpdateSMS,
} = require("../utils/smsService");
const moment = require("moment");

const router = express.Router();

// @route   GET /api/appointments/available-slots
// @desc    Get available time slots for a specific date
// @access  Public
router.get("/available-slots", async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    const selectedDate = moment(date).startOf("day");
    const today = moment().startOf("day");

    if (selectedDate.isBefore(today)) {
      return res
        .status(400)
        .json({ message: "Cannot book appointments for past dates" });
    }

    // Define business hours (9 AM to 6 PM)
    const businessHours = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "12:30",
      "13:00",
      "13:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
      "16:30",
      "17:00",
      "17:30",
    ];

    // Get booked appointments for the date
    const bookedAppointments = await Appointment.find({
      date: {
        $gte: selectedDate.toDate(),
        $lt: selectedDate.clone().add(1, "day").toDate(),
      },
      status: { $ne: "cancelled" },
    });

    const bookedTimes = bookedAppointments.map((apt) => apt.timeSlot);

    // Get blocked time slots
    const blockedSlots = await TimeSlot.find({
      date: {
        $gte: selectedDate.toDate(),
        $lt: selectedDate.clone().add(1, "day").toDate(),
      },
      isBlocked: true,
    });

    const blockedTimes = blockedSlots.map((slot) => slot.time);

    // Filter available slots
    const availableSlots = businessHours.filter(
      (time) => !bookedTimes.includes(time) && !blockedTimes.includes(time)
    );

    res.json({ availableSlots });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   POST /api/appointments
// @desc    Book a new appointment
// @access  Private
router.post(
  "/",
  [
    auth,
    check("service", "Service is required").not().isEmpty(),
    check("date", "Date is required").not().isEmpty(),
    check("timeSlot", "Time slot is required").not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { service, date, timeSlot, description, measurements } = req.body;

    try {
      const selectedDate = moment(date);
      const today = moment().startOf("day");

      if (selectedDate.isBefore(today)) {
        return res
          .status(400)
          .json({ message: "Cannot book appointments for past dates" });
      }

      // Check if time slot is available
      const existingAppointment = await Appointment.findOne({
        date: {
          $gte: selectedDate.startOf("day").toDate(),
          $lt: selectedDate.endOf("day").toDate(),
        },
        timeSlot,
        status: { $ne: "cancelled" },
      });

      if (existingAppointment) {
        return res
          .status(400)
          .json({ message: "This time slot is already booked" });
      }

      // Check if time slot is blocked
      const blockedSlot = await TimeSlot.findOne({
        date: {
          $gte: selectedDate.startOf("day").toDate(),
          $lt: selectedDate.endOf("day").toDate(),
        },
        time: timeSlot,
        isBlocked: true,
      });

      if (blockedSlot) {
        return res
          .status(400)
          .json({ message: "This time slot is not available" });
      }

      const appointment = new Appointment({
        user: req.user.id,
        service,
        date: selectedDate.toDate(),
        timeSlot,
        description,
        measurements,
      });

      await appointment.save();

      // Send confirmation email and SMS
      const user = await User.findById(req.user.id);
      await sendAppointmentConfirmation(user, appointment);
      await sendAppointmentConfirmationSMS(user.phone, appointment);

      res.json(appointment);
    } catch (error) {
      console.error(error.message);
      res.status(500).send("Server error");
    }
  }
);

// @route   GET /api/appointments
// @desc    Get user's appointments
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user.id }).sort({
      date: 1,
      timeSlot: 1,
    });
    res.json(appointments);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   GET /api/appointments/:id
// @desc    Get specific appointment
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate(
      "user",
      "name email phone"
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check if user owns the appointment or is admin
    if (
      appointment.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.json(appointment);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   PUT /api/appointments/:id
// @desc    Update appointment
// @access  Private
router.put("/:id", auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check if user owns the appointment or is admin
    if (
      appointment.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const { service, date, timeSlot, description, measurements, status } =
      req.body;

    if (service) appointment.service = service;
    if (date) appointment.date = date;
    if (timeSlot) appointment.timeSlot = timeSlot;
    if (description) appointment.description = description;
    if (measurements) appointment.measurements = measurements;
    if (status && req.user.role === "admin") appointment.status = status;

    await appointment.save();

    // Send update notification if status changed
    if (status && status !== appointment.status) {
      const user = await User.findById(appointment.user);
      await sendAppointmentUpdate(user, appointment, status);
      await sendAppointmentUpdateSMS(user.phone, appointment, status);
    }

    res.json(appointment);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   DELETE /api/appointments/:id
// @desc    Cancel appointment
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check if user owns the appointment or is admin
    if (
      appointment.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    // Send cancellation notification
    const user = await User.findById(appointment.user);
    await sendAppointmentUpdate(user, appointment, "Cancelled");
    await sendAppointmentUpdateSMS(user.phone, appointment, "Cancelled");

    res.json({ message: "Appointment cancelled successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

module.exports = router;
