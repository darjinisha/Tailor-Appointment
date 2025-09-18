const express = require("express");
const { check, validationResult } = require("express-validator");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const TimeSlot = require("../models/TimeSlot");
const { adminAuth } = require("../middleware/auth");
const { sendAppointmentUpdate } = require("../utils/emailService");
const { sendAppointmentUpdateSMS } = require("../utils/smsService");
const moment = require("moment");

const router = express.Router();

// All routes require admin authentication
router.use(adminAuth);

// @route   GET /api/admin/appointments
// @desc    Get all appointments (admin only)
// @access  Private (Admin)
router.get("/appointments", async (req, res) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (date) {
      const selectedDate = moment(date);
      query.date = {
        $gte: selectedDate.startOf("day").toDate(),
        $lt: selectedDate.endOf("day").toDate(),
      };
    }

    const appointments = await Appointment.find(query)
      .populate("user", "name email phone")
      .sort({ date: 1, timeSlot: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   GET /api/admin/appointments/:id
// @desc    Get specific appointment details (admin only)
// @access  Private (Admin)
router.get("/appointments/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate(
      "user",
      "name email phone address"
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(appointment);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   PUT /api/admin/appointments/:id
// @desc    Update appointment status (admin only)
// @access  Private (Admin)
router.put(
  "/appointments/:id",
  [
    check("status", "Status is required").isIn([
      "pending",
      "confirmed",
      "completed",
      "cancelled",
    ]),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      const { status, notes, price } = req.body;
      const oldStatus = appointment.status;

      if (status) appointment.status = status;
      if (notes) appointment.notes = notes;
      if (price) appointment.price = price;

      await appointment.save();

      // Send notification if status changed
      if (status && status !== oldStatus) {
        const user = await User.findById(appointment.user);
        await sendAppointmentUpdate(user, appointment, status);
        await sendAppointmentUpdateSMS(user.phone, appointment, status);
      }

      res.json(appointment);
    } catch (error) {
      console.error(error.message);
      res.status(500).send("Server error");
    }
  }
);

// @route   GET /api/admin/users
// @desc    Get all users (admin only)
// @access  Private (Admin)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get("/dashboard", async (req, res) => {
  try {
    const today = moment().startOf("day");
    const thisWeek = moment().startOf("week");
    const thisMonth = moment().startOf("month");

    // Today's appointments
    const todayAppointments = await Appointment.countDocuments({
      date: {
        $gte: today.toDate(),
        $lt: today.clone().add(1, "day").toDate(),
      },
    });

    // This week's appointments
    const weekAppointments = await Appointment.countDocuments({
      date: {
        $gte: thisWeek.toDate(),
        $lt: thisWeek.clone().add(1, "week").toDate(),
      },
    });

    // This month's appointments
    const monthAppointments = await Appointment.countDocuments({
      date: {
        $gte: thisMonth.toDate(),
        $lt: thisMonth.clone().add(1, "month").toDate(),
      },
    });

    // Pending appointments
    const pendingAppointments = await Appointment.countDocuments({
      status: "pending",
    });

    // Total users
    const totalUsers = await User.countDocuments({ role: "user" });

    // Recent appointments
    const recentAppointments = await Appointment.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    // Status breakdown
    const statusBreakdown = await Appointment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      todayAppointments,
      weekAppointments,
      monthAppointments,
      pendingAppointments,
      totalUsers,
      recentAppointments,
      statusBreakdown,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   POST /api/admin/block-timeslot
// @desc    Block a time slot (admin only)
// @access  Private (Admin)
router.post(
  "/block-timeslot",
  [
    check("date", "Date is required").not().isEmpty(),
    check("time", "Time is required").not().isEmpty(),
    check("reason", "Reason is required").not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { date, time, reason } = req.body;
      const selectedDate = moment(date).startOf("day");

      // Check if there's already an appointment at this time
      const existingAppointment = await Appointment.findOne({
        date: {
          $gte: selectedDate.toDate(),
          $lt: selectedDate.clone().add(1, "day").toDate(),
        },
        timeSlot: time,
        status: { $ne: "cancelled" },
      });

      if (existingAppointment) {
        return res
          .status(400)
          .json({
            message: "Cannot block time slot with existing appointment",
          });
      }

      // Create or update blocked time slot
      const timeSlot = await TimeSlot.findOneAndUpdate(
        {
          date: {
            $gte: selectedDate.toDate(),
            $lt: selectedDate.clone().add(1, "day").toDate(),
          },
          time,
        },
        {
          date: selectedDate.toDate(),
          time,
          isBlocked: true,
          blockedReason: reason,
        },
        { upsert: true, new: true }
      );

      res.json(timeSlot);
    } catch (error) {
      console.error(error.message);
      res.status(500).send("Server error");
    }
  }
);

// @route   DELETE /api/admin/block-timeslot
// @desc    Unblock a time slot (admin only)
// @access  Private (Admin)
router.delete("/block-timeslot", async (req, res) => {
  try {
    const { date, time } = req.query;
    const selectedDate = moment(date).startOf("day");

    const timeSlot = await TimeSlot.findOneAndDelete({
      date: {
        $gte: selectedDate.toDate(),
        $lt: selectedDate.clone().add(1, "day").toDate(),
      },
      time,
      isBlocked: true,
    });

    if (!timeSlot) {
      return res.status(404).json({ message: "Blocked time slot not found" });
    }

    res.json({ message: "Time slot unblocked successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

// @route   GET /api/admin/blocked-timeslots
// @desc    Get blocked time slots (admin only)
// @access  Private (Admin)
router.get("/blocked-timeslots", async (req, res) => {
  try {
    const { date } = req.query;

    let query = { isBlocked: true };

    if (date) {
      const selectedDate = moment(date);
      query.date = {
        $gte: selectedDate.startOf("day").toDate(),
        $lt: selectedDate.clone().add(1, "day").toDate(),
      };
    }

    const blockedSlots = await TimeSlot.find(query).sort({ date: 1, time: 1 });
    res.json(blockedSlots);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server error");
  }
});

module.exports = router;
