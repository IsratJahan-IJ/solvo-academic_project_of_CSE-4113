const Income = require("../models/Income");

// Add new income
const addIncome = async (req, res) => {
  try {
    const userId = req.user.id;
    const { source, amount, date } = req.body;

    const incomeId = await Income.create({
      userId,
      source,
      amount,
      date,
    });

    res.status(201).json({
      message: "Income added successfully",
      incomeId,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all income for a user
const getAllIncome = async (req, res) => {
  try {
    const userId = req.user.id;
    const income = await Income.getAllByUserId(userId);

    res.status(200).json({
      income,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get income by ID
const getIncomeById = async (req, res) => {
  try {
    const { id } = req.params;
    const income = await Income.findById(id);

    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    // Check if the income belongs to the authenticated user
    if (income.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to access this income" });
    }

    res.status(200).json({
      income,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update income
const updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const { source, amount, date } = req.body;

    // Check if income exists and belongs to user
    const existingIncome = await Income.findById(id);
    if (!existingIncome) {
      return res.status(404).json({ message: "Income not found" });
    }

    if (existingIncome.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this income" });
    }

    const success = await Income.update(id, { source, amount, date });

    if (success) {
      res.status(200).json({
        message: "Income updated successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to update income",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete income
const deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if income exists and belongs to user
    const existingIncome = await Income.findById(id);
    if (!existingIncome) {
      return res.status(404).json({ message: "Income not found" });
    }

    if (existingIncome.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this income" });
    }

    const success = await Income.delete(id);

    if (success) {
      res.status(200).json({
        message: "Income deleted successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to delete income",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get monthly income total
const getMonthlyIncome = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ message: "Year and month are required" });
    }

    const total = await Income.getMonthlyTotal(userId, year, month);

    res.status(200).json({
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addIncome,
  getAllIncome,
  getIncomeById,
  updateIncome,
  deleteIncome,
  getMonthlyIncome,
};
