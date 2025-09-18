import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import {
  FaCalendarAlt,
  FaUsers,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaEdit,
  FaBan,
  FaPlus,
  FaTrash,
} from "react-icons/fa";

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [blockedSlots, setBlockedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [blockReason, setBlockReason] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashboardRes, appointmentsRes, usersRes, blockedRes] =
        await Promise.all([
          axios.get("/api/admin/dashboard"),
          axios.get("/api/admin/appointments"),
          axios.get("/api/admin/users"),
          axios.get("/api/admin/blocked-timeslots"),
        ]);

      setDashboardData(dashboardRes.data);
      setAppointments(appointmentsRes.data.appointments);
      setUsers(usersRes.data);
      setBlockedSlots(blockedRes.data);
    } catch (error) {
      toast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      await axios.put(`/api/admin/appointments/${appointmentId}`, {
        status: newStatus,
      });
      toast.success(`Appointment ${newStatus} successfully`);
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to update appointment status");
    }
  };

  const handleBlockTimeSlot = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !blockReason) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await axios.post("/api/admin/block-timeslot", {
        date: selectedDate,
        time: selectedTime,
        reason: blockReason,
      });
      toast.success("Time slot blocked successfully");
      setSelectedDate("");
      setSelectedTime("");
      setBlockReason("");
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to block time slot");
    }
  };

  const handleUnblockTimeSlot = async (slotId) => {
    try {
      await axios.delete(`/api/admin/block-timeslot?id=${slotId}`);
      toast.success("Time slot unblocked successfully");
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to unblock time slot");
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600">
          Manage appointments, users, and business operations.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {["overview", "appointments", "users", "time-slots"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1).replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && dashboardData && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card text-center">
              <FaCalendarAlt className="text-3xl text-blue-600 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-gray-800">
                {dashboardData.todayAppointments}
              </h3>
              <p className="text-gray-600">Today's Appointments</p>
            </div>
            <div className="card text-center">
              <FaClock className="text-3xl text-yellow-600 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-gray-800">
                {dashboardData.pendingAppointments}
              </h3>
              <p className="text-gray-600">Pending Appointments</p>
            </div>
            <div className="card text-center">
              <FaUsers className="text-3xl text-green-600 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-gray-800">
                {dashboardData.totalUsers}
              </h3>
              <p className="text-gray-600">Total Users</p>
            </div>
            <div className="card text-center">
              <FaCheckCircle className="text-3xl text-purple-600 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-gray-800">
                {dashboardData.weekAppointments}
              </h3>
              <p className="text-gray-600">This Week</p>
            </div>
          </div>

          {/* Recent Appointments */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Recent Appointments</h2>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentAppointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td>{appointment.user.name}</td>
                      <td>{appointment.service}</td>
                      <td>{moment(appointment.date).format("MMM Do, YYYY")}</td>
                      <td>{appointment.timeSlot}</td>
                      <td>
                        <span className={getStatusBadge(appointment.status)}>
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex space-x-2">
                          <button
                            onClick={() =>
                              handleStatusUpdate(appointment._id, "confirmed")
                            }
                            className="text-green-600 hover:text-green-500"
                            title="Confirm"
                          >
                            <FaCheckCircle />
                          </button>
                          <button
                            onClick={() =>
                              handleStatusUpdate(appointment._id, "completed")
                            }
                            className="text-blue-600 hover:text-blue-500"
                            title="Complete"
                          >
                            <FaEye />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">All Appointments</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td>{appointment.user.name}</td>
                    <td>{appointment.service}</td>
                    <td>{moment(appointment.date).format("MMM Do, YYYY")}</td>
                    <td>{appointment.timeSlot}</td>
                    <td>
                      <span className={getStatusBadge(appointment.status)}>
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex space-x-2">
                        {appointment.status === "pending" && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(appointment._id, "confirmed")
                            }
                            className="text-green-600 hover:text-green-500"
                            title="Confirm"
                          >
                            <FaCheckCircle />
                          </button>
                        )}
                        {appointment.status === "confirmed" && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(appointment._id, "completed")
                            }
                            className="text-blue-600 hover:text-blue-500"
                            title="Complete"
                          >
                            <FaEye />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleStatusUpdate(appointment._id, "cancelled")
                          }
                          className="text-red-600 hover:text-red-500"
                          title="Cancel"
                        >
                          <FaTimesCircle />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">All Users</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>
                      <span
                        className={`badge ${
                          user.role === "admin"
                            ? "badge-confirmed"
                            : "badge-pending"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td>{moment(user.createdAt).format("MMM Do, YYYY")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Time Slots Tab */}
      {activeTab === "time-slots" && (
        <div className="space-y-6">
          {/* Block Time Slot Form */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Block Time Slot</h2>
            <form
              onSubmit={handleBlockTimeSlot}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="form-select"
                  required
                >
                  <option value="">Select time</option>
                  {[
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
                  ].map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <input
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="form-input"
                  placeholder="Reason for blocking"
                  required
                />
              </div>
              <div className="form-group flex items-end">
                <button type="submit" className="btn btn-primary w-full">
                  <FaBan />
                  Block Slot
                </button>
              </div>
            </form>
          </div>

          {/* Blocked Time Slots */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Blocked Time Slots</h2>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blockedSlots.map((slot) => (
                    <tr key={slot._id}>
                      <td>{moment(slot.date).format("MMM Do, YYYY")}</td>
                      <td>{slot.time}</td>
                      <td>{slot.blockedReason}</td>
                      <td>
                        <button
                          onClick={() => handleUnblockTimeSlot(slot._id)}
                          className="text-red-600 hover:text-red-500"
                          title="Unblock"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
