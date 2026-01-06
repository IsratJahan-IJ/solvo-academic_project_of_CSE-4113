const express = require("express");
const router = express.Router();
const expenseController = require("../controllers/expenseController");
const { authenticateToken } = require("../middleware/auth");
const { validateExpense } = require("../middleware/validation");

// All expense routes are protected
router.use(authenticateToken);

// Add new expense
router.post("/", validateExpense, expenseController.addExpense);

// Get all expenses for a user
router.get("/", expenseController.getAllExpenses);

// Get expenses by category
router.get("/category/:category", expenseController.getExpensesByCategory);

// Get expense by ID
router.get("/:id", expenseController.getExpenseById);

// Update expense
router.put("/:id", validateExpense, expenseController.updateExpense);

// Delete expense
router.delete("/:id", expenseController.deleteExpense);

// Get monthly expenses total
router.get("/monthly/total", expenseController.getMonthlyExpenses);

// Get monthly expenses by category
router.get(
  "/monthly/by-category",
  expenseController.getMonthlyExpensesByCategory
);

module.exports = router;
