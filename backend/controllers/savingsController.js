const SavingsGoal = require("../models/SavingsGoal");

// Create a new savings goal
const createSavingsGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { targetAmount, targetDate } = req.body;

    const goalId = await SavingsGoal.create({
      userId,
      targetAmount,
      targetDate,
    });

    res.status(201).json({
      message: "Savings goal created successfully",
      goalId,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all savings goals for a user
const getAllSavingsGoals = async (req, res) => {
  try {
    const userId = req.user.id;
    const goals = await SavingsGoal.getAllByUserId(userId);

    res.status(200).json({
      goals,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get savings goal by ID
const getSavingsGoalById = async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await SavingsGoal.findById(id);

    if (!goal) {
      return res.status(404).json({ message: "Savings goal not found" });
    }

    // Check if the goal belongs to the authenticated user
    if (goal.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to access this savings goal" });
    }

    res.status(200).json({
      goal,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update savings goal
const updateSavingsGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { targetAmount, targetDate, currentAmount } = req.body;

    // Check if goal exists and belongs to user
    const existingGoal = await SavingsGoal.findById(id);
    if (!existingGoal) {
      return res.status(404).json({ message: "Savings goal not found" });
    }

    if (existingGoal.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this savings goal" });
    }

    const success = await SavingsGoal.update(id, {
      targetAmount,
      targetDate,
      currentAmount,
    });

    if (success) {
      res.status(200).json({
        message: "Savings goal updated successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to update savings goal",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete savings goal
const deleteSavingsGoal = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if goal exists and belongs to user
    const existingGoal = await SavingsGoal.findById(id);
    if (!existingGoal) {
      return res.status(404).json({ message: "Savings goal not found" });
    }

    if (existingGoal.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this savings goal" });
    }

    const success = await SavingsGoal.delete(id);

    if (success) {
      res.status(200).json({
        message: "Savings goal deleted successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to delete savings goal",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update current savings amount
const updateCurrentSavings = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    // Check if goal exists and belongs to user
    const existingGoal = await SavingsGoal.findById(id);
    if (!existingGoal) {
      return res.status(404).json({ message: "Savings goal not found" });
    }

    if (existingGoal.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this savings goal" });
    }

    const success = await SavingsGoal.updateCurrentAmount(id, amount);

    if (success) {
      res.status(200).json({
        message: "Current savings updated successfully",
      });
    } else {
      res.status(400).json({
        message: "Failed to update current savings",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSavingsGoal,
  getAllSavingsGoals,
  getSavingsGoalById,
  updateSavingsGoal,
  deleteSavingsGoal,
  updateCurrentSavings,
};
