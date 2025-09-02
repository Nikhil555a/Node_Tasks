



const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
    match: [/^[A-Za-z\s]+$/, "First name must contain only alphabets"]
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    match: [/^[A-Za-z\s]+$/, "Last name must contain only alphabets"]
  },
  mobile: {
    type: String,
    required: true,
    validate: {
      validator: v => /^\d{10}$/.test(v),
      message: "Mobile number must be 10 digits"
    }
  },
  email: {
    type: String,
    required: true,
    match: [/^\S+@\S+\.\S+$/, "Invalid email"]
  },
  address: {
    street: {
      type: String,
      match: [/^[A-Za-z0-9\s,\.]+$/, "Street can contain letters, numbers, spaces, commas, and dots only"]
    },
    city: {
      type: String,
      match: [/^[A-Za-z\s]+$/, "City must contain only alphabets"],
      default: ""
    },
    state: {
      type: String,
      match: [/^[A-Za-z\s]+$/, "State must contain only alphabets"],
      default: ""
    },
    country: {
      type: String,
      match: [/^[A-Za-z\s]+$/, "Country must contain only alphabets"],
      default: ""
    }
  },
  loginId: {
    type: String,
    required: true,
    match: [/^[a-zA-Z0-9]{8}$/, "Login ID must be 8 alphanumeric characters"]
  },
  password: {
    type: String,
    required: true,
    match: [/(?=.*[A-Z])(?=.*[a-z])(?=.*\W).{6,}/, "Password must have 6+ chars, 1 uppercase, 1 lowercase, 1 special char"]
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);


