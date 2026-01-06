const express = require("express");
const router = express.Router();
const savingsController = require("../controllers/savingsController");
const { authenticateToken } = require("../middleware/auth");
const { validateSavingsGoal } = require("../middleware/validation");

// All savings routes are protected
router.use(authenticateToken);

// Create a new savings goal
router.post("/", validateSavingsGoal, savingsController.createSavingsGoal);

// Get all savings goals for a user
router.get("/", savingsController.getAllSavingsGoals);

// Get savings goal by ID
router.get("/:id", savingsController.getSavingsGoalById);

// Update savings goal
router.put("/:id", validateSavingsGoal, savingsController.updateSavingsGoal);

// Delete savings goal
router.delete("/:id", savingsController.deleteSavingsGoal);

// Update current savings amount
router.patch("/:id/current", savingsController.updateCurrentSavings);

module.exports = router;
