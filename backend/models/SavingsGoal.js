const pool = require("../config/db");

class SavingsGoal {
  // Create a new savings goal
  static async create(goalData) {
    const { userId, targetAmount, targetDate } = goalData;

    try {
      const [result] = await pool.execute(
        "INSERT INTO savings_goals (user_id, target_amount, target_date) VALUES (?, ?, ?)",
        [userId, targetAmount, targetDate]
      );
      return result.insertId;
    } catch (error) {
      throw new Error("Error creating savings goal: " + error.message);
    }
  }

  // Get all savings goals for a user
  static async getAllByUserId(userId) {
    try {
      const [rows] = await pool.execute(
        "SELECT * FROM savings_goals WHERE user_id = ? ORDER BY created_at DESC",
        [userId]
      );
      return rows;
    } catch (error) {
      throw new Error("Error fetching savings goals: " + error.message);
    }
  }

  // Get savings goal by ID
  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        "SELECT * FROM savings_goals WHERE id = ?",
        [id]
      );
      return rows[0] || null;
    } catch (error) {
      throw new Error("Error finding savings goal: " + error.message);
    }
  }

  // Update savings goal
  static async update(id, goalData) {
    const { targetAmount, targetDate, currentAmount } = goalData;

    try {
      const [result] = await pool.execute(
        "UPDATE savings_goals SET target_amount = ?, target_date = ?, current_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [targetAmount, targetDate, currentAmount, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error("Error updating savings goal: " + error.message);
    }
  }

  // Delete savings goal
  static async delete(id) {
    try {
      const [result] = await pool.execute(
        "DELETE FROM savings_goals WHERE id = ?",
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error("Error deleting savings goal: " + error.message);
    }
  }

  // Update current savings amount
  static async updateCurrentAmount(id, amount) {
    try {
      const [result] = await pool.execute(
        "UPDATE savings_goals SET current_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [amount, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(
        "Error updating current savings amount: " + error.message
      );
    }
  }
}

module.exports = SavingsGoal;
