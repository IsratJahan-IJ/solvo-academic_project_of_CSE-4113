const express = require("express");
const router = express.Router();
const incomeController = require("../controllers/incomeController");
const { authenticateToken } = require("../middleware/auth");
const { validateIncome } = require("../middleware/validation");

// All income routes are protected
router.use(authenticateToken);

// Add new income
router.post("/", validateIncome, incomeController.addIncome);

// Get all income for a user
router.get("/", incomeController.getAllIncome);

// Get income by ID
router.get("/:id", incomeController.getIncomeById);

// Update income
router.put("/:id", validateIncome, incomeController.updateIncome);

// Delete income
router.delete("/:id", incomeController.deleteIncome);

// Get monthly income total
router.get("/monthly/total", incomeController.getMonthlyIncome);

module.exports = router;
