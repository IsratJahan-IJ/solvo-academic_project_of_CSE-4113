const pool = require("../config/db");

class Income {
  // Add new income
  static async create(incomeData) {
    const { userId, source, amount, date } = incomeData;

    try {
      const [result] = await pool.execute(
        "INSERT INTO income (user_id, source, amount, date) VALUES (?, ?, ?, ?)",
        [userId, source, amount, date]
      );
      return result.insertId;
    } catch (error) {
      throw new Error("Error adding income: " + error.message);
    }
  }

  // Get all income for a user
  static async getAllByUserId(userId) {
    try {
      const [rows] = await pool.execute(
        "SELECT * FROM income WHERE user_id = ? ORDER BY date DESC",
        [userId]
      );
      return rows;
    } catch (error) {
      throw new Error("Error fetching income: " + error.message);
    }
  }

  // Get income by ID
  static async findById(id) {
    try {
      const [rows] = await pool.execute("SELECT * FROM income WHERE id = ?", [
        id,
      ]);
      return rows[0] || null;
    } catch (error) {
      throw new Error("Error finding income: " + error.message);
    }
  }

  // Update income
  static async update(id, incomeData) {
    const { source, amount, date } = incomeData;

    try {
      const [result] = await pool.execute(
        "UPDATE income SET source = ?, amount = ?, date = ? WHERE id = ?",
        [source, amount, date, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error("Error updating income: " + error.message);
    }
  }

  // Delete income
  static async delete(id) {
    try {
      const [result] = await pool.execute("DELETE FROM income WHERE id = ?", [
        id,
      ]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error("Error deleting income: " + error.message);
    }
  }

  // Get monthly income total
  static async getMonthlyTotal(userId, year, month) {
    try {
      const [rows] = await pool.execute(
        "SELECT SUM(amount) as total FROM income WHERE user_id = ? AND YEAR(date) = ? AND MONTH(date) = ?",
        [userId, year, month]
      );
      return rows[0].total || 0;
    } catch (error) {
      throw new Error("Error calculating monthly income: " + error.message);
    }
  }
}

module.exports = Income;
