const pool = require("../config/db");
const bcrypt = require("bcryptjs");

class User {
  // Create a new user
  static async create(userData) {
    const { fullName, email, password } = userData;

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
      const [result] = await pool.execute(
        "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
        [fullName, email, hashedPassword]
      );
      return result.insertId;
    } catch (error) {
      throw new Error("Error creating user: " + error.message);
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [
        email,
      ]);
      return rows[0] || null;
    } catch (error) {
      throw new Error("Error finding user: " + error.message);
    }
  }

  // Find user by ID
  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
        [id]
      );
      return rows[0] || null;
    } catch (error) {
      throw new Error("Error finding user: " + error.message);
    }
  }

  // Validate password
  static async validatePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;
