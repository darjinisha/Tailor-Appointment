const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  service: {
    type: String,
    required: true,
    enum: [
      "Suit Alteration",
      "Dress Fitting",
      "Shirt Alteration",
      "Pants Alteration",
      "Custom Suit",
      "Wedding Dress",
      "Other",
    ],
  },
  date: {
    type: Date,
    required: true,
  },
  timeSlot: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending",
  },
  description: {
    type: String,
    trim: true,
  },
  measurements: {
    chest: Number,
    waist: Number,
    hips: Number,
    inseam: Number,
    sleeve: Number,
    neck: Number,
    notes: String,
  },
  price: {
    type: Number,
    default: 0,
  },
  notes: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
appointmentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Appointment", appointmentSchema);
