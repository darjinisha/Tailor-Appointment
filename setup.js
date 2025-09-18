const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config({ path: "./config.env" });

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI ||
        "mongodb://localhost:27017/tailor-appointments",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );

    console.log("Connected to MongoDB");

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log("Admin user already exists");
      process.exit(0);
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const adminUser = new User({
      name: "Admin User",
      email: "admin@tailorpro.com",
      password: hashedPassword,
      phone: "+919725460216",
      role: "admin",
      address: {
        street: "Jalaram Tailor",
        city: "Modasa",
        state: "Gujarat",
        zipCode: "383315",
      },
    });

    await adminUser.save();
    console.log("Admin user created successfully!");
    console.log("Email: admin@tailorpro.com");
    console.log("Password: admin123");
    console.log("Please change these credentials after first login.");
  } catch (error) {
    console.error("Error creating admin user:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createAdminUser();
