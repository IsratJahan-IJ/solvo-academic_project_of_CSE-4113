const Expense = require("../models/Expense");

// Add new expense
const addExpense = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category, amount, description, date } = req.body;

    const expenseId = await Expense.create({
      userId,
      category,
      amount,
      description,
      date,
    });

    res.status(201).json({
      message: "Expense added successfully",
      expenseId,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all expenses for a user
const getAllExpenses = async (req, res) => {
  try {
    const userId = req.user.id;
    const expenses = await Expense.getAllByUserId(userId);

    res.status(200).json({
      expenses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get expenses by category
const getExpensesByCategory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category } = req.params;

    const expenses = await Expense.getByCategory(userId, category);

    res.status(200).json({
      expenses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get expense by ID
const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    // Check if the expense belongs to the authenticated user
    if (expense.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to access this expense" });
    }

    res.status(200).json({
      expense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update expense
const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, description, date } = req.body;

    // Check if expense exists and belongs to user
    const existingExpense = await Expense.findById(id);
    if (!existingExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (existingExpense.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this expense" });
    }

    const success = await Expense.update(id, {
      category,
      amount,
      description,
      date,
    });

    if (success) {
      res.status(200).json({
        message: "Expense updated successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to update expense",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete expense
const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if expense exists and belongs to user
    const existingExpense = await Expense.findById(id);
    if (!existingExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (existingExpense.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this expense" });
    }

    const success = await Expense.delete(id);

    if (success) {
      res.status(200).json({
        message: "Expense deleted successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to delete expense",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get monthly expenses total
const getMonthlyExpenses = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ message: "Year and month are required" });
    }

    const total = await Expense.getMonthlyTotal(userId, year, month);

    res.status(200).json({
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get monthly expenses by category
const getMonthlyExpensesByCategory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ message: "Year and month are required" });
    }

    const expensesByCategory = await Expense.getMonthlyByCategory(
      userId,
      year,
      month
    );

    res.status(200).json({
      expensesByCategory,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addExpense,
  getAllExpenses,
  getExpensesByCategory,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getMonthlyExpenses,
  getMonthlyExpensesByCategory,
};
