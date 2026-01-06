const express = require("express");
const router = express.Router();
const suggestionController = require("../controllers/suggestionController");
const { authenticateToken } = require("../middleware/auth");

// All suggestion routes are protected
router.use(authenticateToken);

// Get budget suggestions
router.get("/budget", suggestionController.getBudgetSuggestions);

// Get optimal spending limit
router.get("/optimal-limit", suggestionController.getOptimalSpendingLimit);

module.exports = router;
