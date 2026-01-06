const { body, validationResult } = require("express-validator");

// Validation rules for user registration
const validateUserRegistration = [
  body("fullName").notEmpty().withMessage("Full name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  // Check for validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

// Validation rules for user login
const validateUserLogin = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),

  // Check for validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

// Validation rules for income
const validateIncome = [
  body("source").notEmpty().withMessage("Income source is required"),
  body("amount").isNumeric().withMessage("Amount must be a number"),
  body("date").isDate().withMessage("Valid date is required"),

  // Check for validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

// Validation rules for expense
const validateExpense = [
  body("category").notEmpty().withMessage("Expense category is required"),
  body("amount").isNumeric().withMessage("Amount must be a number"),
  body("date").isDate().withMessage("Valid date is required"),

  // Check for validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

// Validation rules for savings goal
const validateSavingsGoal = [
  body("targetAmount")
    .isNumeric()
    .withMessage("Target amount must be a number"),
  body("targetDate").isDate().withMessage("Valid target date is required"),

  // Check for validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateIncome,
  validateExpense,
  validateSavingsGoal,
};
