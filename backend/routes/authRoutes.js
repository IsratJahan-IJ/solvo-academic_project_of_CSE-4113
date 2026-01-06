const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");
const {
  validateUserRegistration,
  validateUserLogin,
} = require("../middleware/validation");

// Register a new user
router.post("/register", validateUserRegistration, authController.register);

// Login user
router.post("/login", validateUserLogin, authController.login);

// Get user profile (protected route)
router.get("/profile", authenticateToken, authController.getProfile);

module.exports = router;
