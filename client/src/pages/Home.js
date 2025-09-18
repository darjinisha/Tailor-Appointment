import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  FaCut,
  FaRuler,
  FaClock,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
} from "react-icons/fa";

const Home = () => {
  const { isAuthenticated } = useAuth();

  const services = [
    {
      icon: <FaCut className="text-4xl text-blue-600" />,
      title: "Suit Alteration",
      description:
        "Professional suit fitting and alteration services for the perfect fit.",
    },
    {
      icon: <FaRuler className="text-4xl text-blue-600" />,
      title: "Custom Measurements",
      description: "Precise measurements taken for custom-made garments.",
    },
    {
      icon: <FaClock className="text-4xl text-blue-600" />,
      title: "Quick Turnaround",
      description: "Fast and reliable service with quality craftsmanship.",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white py-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Content */}
            <div className="text-center lg:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                <span className="text-white no-decoration">
                  Professional Tailor Services
                </span>
              </h1>
              <p className="text-xl mb-8 text-blue-100 leading-relaxed">
                Experience the finest tailoring services with expert
                craftsmanship and attention to detail. Book your appointment
                today and get the perfect fit you deserve at{" "}
                <span className="font-bold text-white border-b-2 border-yellow-400 pb-1">
                  Jalaram Tailor
                </span>
                .
              </p>
            </div>

            {/* Right Side - Buttons */}
            <div className="flex flex-col items-center lg:items-start justify-center space-y-6">
              {isAuthenticated ? (
                <div className="text-center lg:text-left">
                  <h3 className="text-2xl font-semibold mb-4">
                    Ready to Book?
                  </h3>
                  <Link
                    to="/book-appointment"
                    className="btn bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Book Appointment
                  </Link>
                </div>
              ) : (
                <div className="text-center lg:text-left">
                  <h3 className="text-2xl font-semibold mb-4">
                    Get Started Today
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                      to="/register"
                      className="btn bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Get Started
                    </Link>
                    <Link
                      to="/login"
                      className="btn btn-outline border-white text-white hover:bg-white hover:text-blue-600 text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Login
                    </Link>
                  </div>
                </div>
              )}

              {/* Additional Info Card */}
              <div className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm border border-white/20 max-w-sm">
                <div className="text-center">
                  <FaCut className="text-6xl mx-auto mb-4 text-white" />
                  <h4 className="text-xl font-semibold mb-2">
                    Expert Tailoring
                  </h4>
                  <p className="text-blue-100 text-sm">
                    Professional services for all your clothing needs
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              Our Services
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg leading-relaxed">
              We offer a comprehensive range of tailoring services to meet all
              your clothing needs with precision and care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div
                key={index}
                className="card text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 border-0 bg-gradient-to-br from-gray-50 to-white"
              >
                <div className="mb-6">{service.icon}</div>
                <h3 className="text-xl font-semibold mb-4 text-gray-800">
                  {service.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-br from-gray-50 to-gray-100 py-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-800 mb-8">
                Why Choose Our Tailor Shop?
              </h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600 text-white rounded-full p-3 mt-1 flex-shrink-0">
                    <FaCut size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg mb-2">
                      Expert Craftsmanship
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Years of experience in professional tailoring with
                      attention to every detail
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600 text-white rounded-full p-3 mt-1 flex-shrink-0">
                    <FaRuler size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg mb-2">
                      Perfect Fit Guarantee
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Precise measurements and fittings for optimal results
                      every time
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600 text-white rounded-full p-3 mt-1 flex-shrink-0">
                    <FaClock size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg mb-2">
                      Convenient Booking
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Easy online appointment scheduling system available 24/7
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-200">
              <h3 className="text-2xl font-semibold mb-6 text-gray-800">
                Business Hours
              </h3>
              <div className="space-y-4 text-gray-600">
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="font-medium">Monday - Friday</span>
                  <span className="text-blue-600 font-semibold">
                    9:00 AM - 6:00 PM
                  </span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="font-medium">Saturday</span>
                  <span className="text-blue-600 font-semibold">
                    9:00 AM - 4:00 PM
                  </span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="font-medium">Sunday</span>
                  <span className="text-red-600 font-semibold">Closed</span>
                </div>
              </div>
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800 text-sm font-medium">
                  📞 Call us for urgent alterations or special appointments
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              Contact Us
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Get in touch with us for any questions or concerns. We're here to
              help!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 border-0 bg-gradient-to-br from-blue-50 to-white">
              <FaPhone className="text-4xl text-blue-600 mx-auto mb-6" />
              <h3 className="font-semibold mb-3 text-lg text-gray-800">
                Phone
              </h3>
              <p className="text-gray-600 text-lg">+91 9725460216</p>
              <p className="text-gray-500 text-sm mt-2">
                Available during business hours
              </p>
            </div>
            <div className="card text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 border-0 bg-gradient-to-br from-green-50 to-white">
              <FaEnvelope className="text-4xl text-green-600 mx-auto mb-6" />
              <h3 className="font-semibold mb-3 text-lg text-gray-800">
                Email
              </h3>
              <p className="text-gray-600 text-lg">darjinisha2004@.com</p>
              <p className="text-gray-500 text-sm mt-2">
                We respond within 24 hours
              </p>
            </div>
            <div className="card text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 border-0 bg-gradient-to-br from-purple-50 to-white">
              <FaMapMarkerAlt className="text-4xl text-purple-600 mx-auto mb-6" />
              <h3 className="font-semibold mb-3 text-lg text-gray-800">
                Address
              </h3>
              <p className="text-gray-600 text-lg">
                Jalaram Tailor
                <br />
                Modasa, Gujarat 383315
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Free parking available
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
