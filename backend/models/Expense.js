const pool = require("../config/db");

class Expense {
  // Add new expense
  static async create(expenseData) {
    const { userId, category, amount, description, date } = expenseData;

    try {
      const [result] = await pool.execute(
        "INSERT INTO expenses (user_id, category, amount, description, date) VALUES (?, ?, ?, ?, ?)",
        [userId, category, amount, description, date]
      );
      return result.insertId;
    } catch (error) {
      throw new Error("Error adding expense: " + error.message);
    }
  }

  // Get all expenses for a user
  static async getAllByUserId(userId) {
    try {
      const [rows] = await pool.execute(
        "SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC",
        [userId]
      );
      return rows;
    } catch (error) {
      throw new Error("Error fetching expenses: " + error.message);
    }
  }

  // Get expenses by category
  static async getByCategory(userId, category) {
    try {
      const [rows] = await pool.execute(
        "SELECT * FROM expenses WHERE user_id = ? AND category = ? ORDER BY date DESC",
        [userId, category]
      );
      return rows;
    } catch (error) {
      throw new Error("Error fetching expenses by category: " + error.message);
    }
  }

  // Get expense by ID
  static async findById(id) {
    try {
      const [rows] = await pool.execute("SELECT * FROM expenses WHERE id = ?", [
        id,
      ]);
      return rows[0] || null;
    } catch (error) {
      throw new Error("Error finding expense: " + error.message);
    }
  }

  // Update expense
  static async update(id, expenseData) {
    const { category, amount, description, date } = expenseData;

    try {
      const [result] = await pool.execute(
        "UPDATE expenses SET category = ?, amount = ?, description = ?, date = ? WHERE id = ?",
        [category, amount, description, date, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error("Error updating expense: " + error.message);
    }
  }

  // Delete expense
  static async delete(id) {
    try {
      const [result] = await pool.execute("DELETE FROM expenses WHERE id = ?", [
        id,
      ]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error("Error deleting expense: " + error.message);
    }
  }

  // Get monthly expenses total
  static async getMonthlyTotal(userId, year, month) {
    try {
      const [rows] = await pool.execute(
        "SELECT SUM(amount) as total FROM expenses WHERE user_id = ? AND YEAR(date) = ? AND MONTH(date) = ?",
        [userId, year, month]
      );
      return rows[0].total || 0;
    } catch (error) {
      throw new Error("Error calculating monthly expenses: " + error.message);
    }
  }

  // Get monthly expenses by category
  static async getMonthlyByCategory(userId, year, month) {
    try {
      const [rows] = await pool.execute(
        "SELECT category, SUM(amount) as total FROM expenses WHERE user_id = ? AND YEAR(date) = ? AND MONTH(date) = ? GROUP BY category",
        [userId, year, month]
      );
      return rows;
    } catch (error) {
      throw new Error(
        "Error calculating monthly expenses by category: " + error.message
      );
    }
  }
}

module.exports = Expense;
