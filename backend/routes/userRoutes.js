const express = require("express");
const User = require("../models/User");
const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, mobile, email, loginId, password, address } = req.body;

    if (!firstName || !lastName || !mobile || !email || !loginId || !password || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existEmail = await User.findOne({ email });
    if (existEmail) return res.status(400).json({ message: "Email already registered" });

    const existLogin = await User.findOne({ loginId });
    if (existLogin) return res.status(400).json({ message: "LoginId already registered" });

    const user = new User({ firstName, lastName, mobile, email, loginId, password, address });
    await user.save();

    res.json({ message: "User Registered", user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Login (by loginId + password)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    res.json({ message: "Login successful", user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Get user by email
router.get("/get-user/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email }).select("-__v");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

