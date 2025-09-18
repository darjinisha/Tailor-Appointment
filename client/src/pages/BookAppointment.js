import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";
import { FaCalendarAlt, FaClock, FaCut, FaFileAlt } from "react-icons/fa";

const BookAppointment = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    service: "",
    date: null,
    timeSlot: "",
    description: "",
    measurements: {
      chest: "",
      waist: "",
      hips: "",
      inseam: "",
      sleeve: "",
      neck: "",
      notes: "",
    },
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const services = [
    "Suit Alteration",
    "Dress Fitting",
    "Shirt Alteration",
    "Pants Alteration",
    "Custom Suit",
    "Wedding Dress",
    "Other",
  ];

  const timeSlots = [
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleDateChange = async (date) => {
    setFormData((prev) => ({ ...prev, date, timeSlot: "" }));
    if (date) {
      await fetchAvailableSlots(date);
    }
  };

  const fetchAvailableSlots = async (date) => {
    setLoadingSlots(true);
    try {
      const response = await axios.get(
        `/api/appointments/available-slots?date=${moment(date).format(
          "YYYY-MM-DD"
        )}`
      );
      setAvailableSlots(response.data.availableSlots);
    } catch (error) {
      toast.error("Failed to fetch available time slots");
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.service || !formData.date || !formData.timeSlot) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const appointmentData = {
        ...formData,
        date: moment(formData.date).format("YYYY-MM-DD"),
      };

      await axios.post("/api/appointments", appointmentData);
      toast.success("Appointment booked successfully!");
      navigate("/my-appointments");
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to book appointment";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const filterDate = (date) => {
    // Disable past dates and Sundays
    const day = date.getDay();
    return moment(date).isAfter(moment(), "day") && day !== 0;
  };

  return (
    <div className="py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Book Appointment
          </h1>
          <p className="text-gray-600">
            Schedule your appointment with our professional tailor services.
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Service Selection */}
            <div className="form-group">
              <label htmlFor="service" className="form-label">
                <FaCut className="inline mr-2" />
                Service Type *
              </label>
              <select
                id="service"
                name="service"
                value={formData.service}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="">Select a service</option>
                {services.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Selection */}
            <div className="form-group">
              <label htmlFor="date" className="form-label">
                <FaCalendarAlt className="inline mr-2" />
                Appointment Date *
              </label>
              <DatePicker
                selected={formData.date}
                onChange={handleDateChange}
                filterDate={filterDate}
                minDate={new Date()}
                dateFormat="MMMM d, yyyy"
                placeholderText="Select appointment date"
                className="form-input w-full"
                required
              />
            </div>

            {/* Time Slot Selection */}
            <div className="form-group">
              <label htmlFor="timeSlot" className="form-label">
                <FaClock className="inline mr-2" />
                Time Slot *
              </label>
              {loadingSlots ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-600 mt-2">
                    Loading available slots...
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, timeSlot: time }))
                      }
                      className={`p-3 text-center rounded-lg border transition-colors ${
                        formData.timeSlot === time
                          ? "bg-blue-600 text-white border-blue-600"
                          : availableSlots.includes(time)
                          ? "border-gray-300 hover:border-blue-500 hover:bg-blue-50"
                          : "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                      disabled={!availableSlots.includes(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              )}
              {formData.date &&
                availableSlots.length === 0 &&
                !loadingSlots && (
                  <p className="text-sm text-red-600 mt-2">
                    No available slots for this date. Please select another
                    date.
                  </p>
                )}
            </div>

            {/* Description */}
            <div className="form-group">
              <label htmlFor="description" className="form-label">
                <FaFileAlt className="inline mr-2" />
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Describe your requirements or any special instructions..."
                rows="3"
              />
            </div>

            {/* Measurements Section */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">
                Measurements (Optional)
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label htmlFor="chest" className="form-label">
                    Chest (inches)
                  </label>
                  <input
                    type="number"
                    id="chest"
                    name="measurements.chest"
                    value={formData.measurements.chest}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Chest measurement"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="waist" className="form-label">
                    Waist (inches)
                  </label>
                  <input
                    type="number"
                    id="waist"
                    name="measurements.waist"
                    value={formData.measurements.waist}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Waist measurement"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="hips" className="form-label">
                    Hips (inches)
                  </label>
                  <input
                    type="number"
                    id="hips"
                    name="measurements.hips"
                    value={formData.measurements.hips}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Hips measurement"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="inseam" className="form-label">
                    Inseam (inches)
                  </label>
                  <input
                    type="number"
                    id="inseam"
                    name="measurements.inseam"
                    value={formData.measurements.inseam}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Inseam measurement"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="sleeve" className="form-label">
                    Sleeve (inches)
                  </label>
                  <input
                    type="number"
                    id="sleeve"
                    name="measurements.sleeve"
                    value={formData.measurements.sleeve}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Sleeve measurement"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="neck" className="form-label">
                    Neck (inches)
                  </label>
                  <input
                    type="number"
                    id="neck"
                    name="measurements.neck"
                    value={formData.measurements.neck}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Neck measurement"
                    step="0.1"
                  />
                </div>
              </div>
              <div className="form-group mt-4">
                <label htmlFor="measurementNotes" className="form-label">
                  Measurement Notes
                </label>
                <textarea
                  id="measurementNotes"
                  name="measurements.notes"
                  value={formData.measurements.notes}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Any additional notes about measurements..."
                  rows="2"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? "Booking..." : "Book Appointment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
