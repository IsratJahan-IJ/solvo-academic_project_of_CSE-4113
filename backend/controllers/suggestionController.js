const Income = require("../models/Income");
const Expense = require("../models/Expense");
const SavingsGoal = require("../models/SavingsGoal");
const budgetOptimizer = require("../services/budgetOptimizer");

// Get budget suggestions
const getBudgetSuggestions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ message: "Year and month are required" });
    }

    // Get monthly income
    const monthlyIncome = await Income.getMonthlyTotal(userId, year, month);

    // Get monthly expenses by category
    const expensesByCategory = await Expense.getMonthlyByCategory(
      userId,
      year,
      month
    );

    // Get user's savings goals
    const savingsGoals = await SavingsGoal.getAllByUserId(userId);

    // Calculate total monthly expenses
    const monthlyExpenses = expensesByCategory.reduce(
      (total, expense) => total + parseFloat(expense.total),
      0
    );

    // Calculate current savings
    const currentSavings = monthlyIncome - monthlyExpenses;

    // Get budget optimization suggestions
    const suggestions = await budgetOptimizer.generateSuggestions(
      monthlyIncome,
      expensesByCategory,
      savingsGoals,
      currentSavings
    );

    res.status(200).json({
      monthlyIncome,
      monthlyExpenses,
      currentSavings,
      suggestions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get optimal spending limit
const getOptimalSpendingLimit = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ message: "Year and month are required" });
    }

    // Get monthly income
    const monthlyIncome = await Income.getMonthlyTotal(userId, year, month);

    // Get user's savings goals
    const savingsGoals = await SavingsGoal.getAllByUserId(userId);

    // Calculate optimal spending limit
    const optimalLimit = await budgetOptimizer.calculateOptimalSpendingLimit(
      monthlyIncome,
      savingsGoals
    );

    res.status(200).json({
      optimalSpendingLimit: optimalLimit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBudgetSuggestions,
  getOptimalSpendingLimit,
};
