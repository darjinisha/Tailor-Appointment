const mongoose = require("mongoose");

const timeSlotSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  blockedReason: {
    type: String,
    trim: true,
  },
});

// Compound index to ensure unique date-time combinations
timeSlotSchema.index({ date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model("TimeSlot", timeSlotSchema);
