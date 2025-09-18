import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import { FaCalendarAlt, FaClock, FaUser, FaPlus, FaEye } from "react-icons/fa";
import moment from "moment";

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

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

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: "badge-pending",
      confirmed: "badge-confirmed",
      completed: "badge-completed",
      cancelled: "badge-cancelled",
    };
    return `badge ${statusClasses[status] || "badge-pending"}`;
  };

  const upcomingAppointments = appointments
    .filter(
      (apt) => moment(apt.date).isAfter(moment()) && apt.status !== "cancelled"
    )
    .slice(0, 3);

  const recentAppointments = appointments
    .sort((a, b) => moment(b.date).valueOf() - moment(a.date).valueOf())
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Manage your appointments and book new ones with ease.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <FaCalendarAlt className="text-3xl text-blue-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">
            {appointments.length}
          </h3>
          <p className="text-gray-600">Total Appointments</p>
        </div>
        <div className="card text-center">
          <FaClock className="text-3xl text-yellow-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">
            {appointments.filter((apt) => apt.status === "pending").length}
          </h3>
          <p className="text-gray-600">Pending</p>
        </div>
        <div className="card text-center">
          <FaUser className="text-3xl text-green-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">
            {appointments.filter((apt) => apt.status === "confirmed").length}
          </h3>
          <p className="text-gray-600">Confirmed</p>
        </div>
        <div className="card text-center">
          <FaEye className="text-3xl text-purple-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">
            {appointments.filter((apt) => apt.status === "completed").length}
          </h3>
          <p className="text-gray-600">Completed</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/book-appointment"
              className="btn btn-primary w-full justify-center"
            >
              <FaPlus />
              Book New Appointment
            </Link>
            <Link
              to="/my-appointments"
              className="btn btn-outline w-full justify-center"
            >
              <FaEye />
              View All Appointments
            </Link>
            <Link
              to="/profile"
              className="btn btn-outline w-full justify-center"
            >
              <FaUser />
              Update Profile
            </Link>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Upcoming Appointments</h2>
          {upcomingAppointments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAppointments.map((appointment) => (
                <div key={appointment._id} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium">{appointment.service}</h3>
                    <span className={getStatusBadge(appointment.status)}>
                      {appointment.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {moment(appointment.date).format("MMMM Do, YYYY")} at{" "}
                    {appointment.timeSlot}
                  </p>
                  {appointment.description && (
                    <p className="text-sm text-gray-500 mt-1">
                      {appointment.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              No upcoming appointments. Book your first appointment!
            </p>
          )}
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Recent Appointments</h2>
          <Link
            to="/my-appointments"
            className="text-blue-600 hover:text-blue-500"
          >
            View All
          </Link>
        </div>

        {recentAppointments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td>{appointment.service}</td>
                    <td>{moment(appointment.date).format("MMM Do, YYYY")}</td>
                    <td>{appointment.timeSlot}</td>
                    <td>
                      <span className={getStatusBadge(appointment.status)}>
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/my-appointments/${appointment._id}`}
                        className="text-blue-600 hover:text-blue-500 text-sm"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No appointments yet. Start by booking your first appointment!
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
