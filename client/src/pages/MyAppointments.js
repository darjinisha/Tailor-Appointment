import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import { FaCalendarAlt, FaClock, FaCut, FaTrash, FaEdit } from "react-icons/fa";

const MyAppointments = () => {
  const { id } = useParams();
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (id) {
      fetchAppointmentDetails(id);
    } else {
      fetchAppointments();
    }
  }, [id]);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get("/api/appointments");
      setAppointments(response.data);
    } catch (error) {
      toast.error("Failed to fetch appointments");
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointmentDetails = async (appointmentId) => {
    try {
      const response = await axios.get(`/api/appointments/${appointmentId}`);
      setSelectedAppointment(response.data);
    } catch (error) {
      toast.error("Failed to fetch appointment details");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await axios.delete(`/api/appointments/${appointmentId}`);
        toast.success("Appointment cancelled successfully");
        fetchAppointments();
      } catch (error) {
        toast.error("Failed to cancel appointment");
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: "badge-pending",
      confirmed: "badge-confirmed",
      completed: "badge-completed",
      cancelled: "badge-cancelled",
    };
    return `badge ${statusClasses[status] || "badge-pending"}`;
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (filter === "all") return true;
    return apt.status === filter;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show single appointment details
  if (selectedAppointment) {
    return (
      <div className="py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => window.history.back()}
              className="btn btn-outline mb-4"
            >
              ← Back to Appointments
            </button>
            <h1 className="text-3xl font-bold text-gray-800">
              Appointment Details
            </h1>
          </div>

          <div className="card">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">
                  Appointment Information
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <FaCut className="text-blue-600 mr-3" />
                    <span className="font-medium">Service:</span>
                    <span className="ml-2">{selectedAppointment.service}</span>
                  </div>
                  <div className="flex items-center">
                    <FaCalendarAlt className="text-blue-600 mr-3" />
                    <span className="font-medium">Date:</span>
                    <span className="ml-2">
                      {moment(selectedAppointment.date).format("MMMM Do, YYYY")}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FaClock className="text-blue-600 mr-3" />
                    <span className="font-medium">Time:</span>
                    <span className="ml-2">{selectedAppointment.timeSlot}</span>
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>
                    <span
                      className={`ml-2 ${getStatusBadge(
                        selectedAppointment.status
                      )}`}
                    >
                      {selectedAppointment.status}
                    </span>
                  </div>
                  {selectedAppointment.description && (
                    <div>
                      <span className="font-medium">Description:</span>
                      <p className="mt-1 text-gray-600">
                        {selectedAppointment.description}
                      </p>
                    </div>
                  )}
                  {selectedAppointment.notes && (
                    <div>
                      <span className="font-medium">Notes:</span>
                      <p className="mt-1 text-gray-600">
                        {selectedAppointment.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {selectedAppointment.measurements && (
                <div>
                  <h2 className="text-xl font-semibold mb-4">Measurements</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(selectedAppointment.measurements).map(
                      ([key, value]) => {
                        if (key === "notes" || !value) return null;
                        return (
                          <div key={key}>
                            <span className="font-medium capitalize">
                              {key}:
                            </span>
                            <span className="ml-2">{value}"</span>
                          </div>
                        );
                      }
                    )}
                  </div>
                  {selectedAppointment.measurements.notes && (
                    <div className="mt-3">
                      <span className="font-medium">Notes:</span>
                      <p className="mt-1 text-gray-600">
                        {selectedAppointment.measurements.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {selectedAppointment.status === "pending" && (
              <div className="mt-6 pt-6 border-t">
                <button
                  onClick={() =>
                    handleCancelAppointment(selectedAppointment._id)
                  }
                  className="btn btn-danger"
                >
                  <FaTrash />
                  Cancel Appointment
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show appointments list
  return (
    <div className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          My Appointments
        </h1>
        <p className="text-gray-600">View and manage all your appointments</p>
      </div>

      {/* Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "confirmed", "completed", "cancelled"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === status
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            )
          )}
        </div>
      </div>

      {filteredAppointments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAppointments.map((appointment) => (
            <div
              key={appointment._id}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-lg">{appointment.service}</h3>
                <span className={getStatusBadge(appointment.status)}>
                  {appointment.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-gray-600">
                  <FaCalendarAlt className="mr-2" />
                  {moment(appointment.date).format("MMM Do, YYYY")}
                </div>
                <div className="flex items-center text-gray-600">
                  <FaClock className="mr-2" />
                  {appointment.timeSlot}
                </div>
              </div>

              {appointment.description && (
                <p className="text-gray-600 text-sm mb-4">
                  {appointment.description}
                </p>
              )}

              <div className="flex justify-between items-center">
                <button
                  onClick={() => setSelectedAppointment(appointment)}
                  className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                >
                  View Details
                </button>

                {appointment.status === "pending" && (
                  <button
                    onClick={() => handleCancelAppointment(appointment._id)}
                    className="text-red-600 hover:text-red-500 text-sm font-medium"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <FaCalendarAlt className="text-6xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            {filter === "all"
              ? "No appointments found"
              : `No ${filter} appointments`}
          </h3>
          <p className="text-gray-500">
            {filter === "all"
              ? "Start by booking your first appointment!"
              : `You don't have any ${filter} appointments.`}
          </p>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
