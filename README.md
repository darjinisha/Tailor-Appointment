# Jalaram Tailor - Appointment Booking System

A comprehensive MERN stack application for managing appointments at Jalaram Tailor. This system allows customers to book appointments, view available time slots, and manage their bookings, while providing admin functionality for managing appointments and business operations.

## Features

### Customer Features

- **User Registration & Authentication**: Secure user accounts with JWT authentication
- **Appointment Booking**: Easy-to-use interface for booking appointments
- **Time Slot Selection**: View and select available time slots
- **Appointment Management**: View, edit, and cancel appointments
- **Profile Management**: Update personal information and preferences
- **Email & SMS Notifications**: Receive confirmations and reminders

### Admin Features

- **Dashboard**: Overview of appointments, customers, and business metrics
- **Appointment Management**: View, approve, reject, and manage all appointments
- **Customer Management**: View customer information and appointment history
- **Time Slot Management**: Configure available time slots and business hours
- **Notification System**: Send updates and reminders to customers

## Technology Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email notifications
- **Twilio** - SMS notifications

### Frontend

- **React.js** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **React Icons** - Icon library

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd jalaram-tailor-appointment-system
   ```

2. **Install dependencies**

   ```bash
   npm install
   npm run install-client
   ```

3. **Environment Configuration**
   Create a `config.env` file in the root directory:

   ```env
   MONGODB_URI=mongodb://localhost:27017/jalaram-tailor-appointments
   JWT_SECRET=your_jwt_secret_key_here
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number
   NODE_ENV=development
   ```

4. **Setup Admin User**

   ```bash
   npm run setup
   ```

5. **Start the application**

   ```bash
   # Development mode (both frontend and backend)
   npm run dev

   # Production mode
   npm start
   ```

## Usage

### For Customers

1. Register an account or login
2. Navigate to "Book Appointment"
3. Select service type and preferred date/time
4. Fill in appointment details
5. Submit booking request
6. Receive confirmation via email/SMS

### For Admins

1. Login with admin credentials
2. Access admin dashboard
3. Manage appointments and customers
4. Configure business settings
5. Send notifications

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/user` - Get user profile
- `PUT /api/auth/user` - Update user profile

### Appointments

- `GET /api/appointments` - Get user appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Admin

- `GET /api/admin/appointments` - Get all appointments
- `PUT /api/admin/appointments/:id` - Update appointment status
- `GET /api/admin/users` - Get all users
- `GET /api/admin/stats` - Get business statistics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.
