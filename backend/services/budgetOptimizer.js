/**
 * Budget Optimizer Service
 * This service provides AI-powered budget optimization suggestions
 */

class BudgetOptimizer {
  /**
   * Generate budget suggestions based on income, expenses, and savings goals
   * @param {number} monthlyIncome - User's monthly income
   * @param {Array} expensesByCategory - Array of expenses by category
   * @param {Array} savingsGoals - Array of user's savings goals
   * @param {number} currentSavings - User's current savings
   * @returns {Object} - Budget suggestions
   */
  async generateSuggestions(
    monthlyIncome,
    expensesByCategory,
    savingsGoals,
    currentSavings
  ) {
    try {
      // Calculate total expenses
      const totalExpenses = expensesByCategory.reduce(
        (total, expense) => total + parseFloat(expense.total),
        0
      );

      // Calculate savings rate
      const savingsRate =
        monthlyIncome > 0 ? (currentSavings / monthlyIncome) * 100 : 0;

      // Get primary savings goal (most recent or highest priority)
      const primaryGoal = this.getPrimarySavingsGoal(savingsGoals);

      // Calculate recommended savings rate
      const recommendedSavingsRate = this.calculateRecommendedSavingsRate(
        monthlyIncome,
        primaryGoal
      );

      // Calculate optimal spending limit
      const optimalSpendingLimit =
        monthlyIncome * (1 - recommendedSavingsRate / 100);

      // Analyze spending patterns
      const spendingAnalysis = this.analyzeSpendingPatterns(expensesByCategory);

      // Generate category-specific suggestions
      const categorySuggestions = this.generateCategorySuggestions(
        expensesByCategory,
        optimalSpendingLimit
      );

      // Generate overall suggestions
      const overallSuggestions = this.generateOverallSuggestions(
        monthlyIncome,
        totalExpenses,
        currentSavings,
        savingsRate,
        recommendedSavingsRate,
        primaryGoal
      );

      return {
        savingsRate: parseFloat(savingsRate.toFixed(2)),
        recommendedSavingsRate: parseFloat(recommendedSavingsRate.toFixed(2)),
        optimalSpendingLimit: parseFloat(optimalSpendingLimit.toFixed(2)),
        spendingAnalysis,
        categorySuggestions,
        overallSuggestions,
      };
    } catch (error) {
      console.error("Error generating budget suggestions:", error);
      throw new Error("Failed to generate budget suggestions");
    }
  }

  /**
   * Calculate optimal spending limit based on income and savings goals
   * @param {number} monthlyIncome - User's monthly income
   * @param {Array} savingsGoals - Array of user's savings goals
   * @returns {number} - Optimal spending limit
   */
  async calculateOptimalSpendingLimit(monthlyIncome, savingsGoals) {
    try {
      // Get primary savings goal
      const primaryGoal = this.getPrimarySavingsGoal(savingsGoals);

      // Calculate recommended savings rate
      const recommendedSavingsRate = this.calculateRecommendedSavingsRate(
        monthlyIncome,
        primaryGoal
      );

      // Calculate optimal spending limit
      const optimalSpendingLimit =
        monthlyIncome * (1 - recommendedSavingsRate / 100);

      return parseFloat(optimalSpendingLimit.toFixed(2));
    } catch (error) {
      console.error("Error calculating optimal spending limit:", error);
      throw new Error("Failed to calculate optimal spending limit");
    }
  }

  /**
   * Get primary savings goal (most recent or highest priority)
   * @param {Array} savingsGoals - Array of savings goals
   * @returns {Object|null} - Primary savings goal or null if no goals
   */
  getPrimarySavingsGoal(savingsGoals) {
    if (!savingsGoals || savingsGoals.length === 0) {
      return null;
    }

    // For now, we'll use the most recently created goal
    // In a more advanced implementation, we might consider priority or target amount
    return savingsGoals[0];
  }

  /**
   * Calculate recommended savings rate based on income and savings goals
   * @param {number} monthlyIncome - User's monthly income
   * @param {Object} savingsGoal - User's primary savings goal
   * @returns {number} - Recommended savings rate as a percentage
   */
  calculateRecommendedSavingsRate(monthlyIncome, savingsGoal) {
    // Default savings rate if no goal is set
    if (!savingsGoal) {
      return 20; // 20% is a commonly recommended savings rate
    }

    // Calculate months until target date
    const now = new Date();
    const targetDate = new Date(savingsGoal.target_date);
    const monthsUntilTarget = Math.max(
      1,
      (targetDate.getFullYear() - now.getFullYear()) * 12 +
        (targetDate.getMonth() - now.getMonth())
    );

    // Calculate required monthly savings to reach goal
    const remainingAmount =
      savingsGoal.target_amount - savingsGoal.current_amount;
    const requiredMonthlySavings = remainingAmount / monthsUntilTarget;

    // Calculate recommended savings rate
    const recommendedSavingsRate =
      (requiredMonthlySavings / monthlyIncome) * 100;

    // Cap at 50% to ensure reasonable living expenses
    return Math.min(50, Math.max(10, recommendedSavingsRate));
  }

  /**
   * Analyze spending patterns by category
   * @param {Array} expensesByCategory - Array of expenses by category
   * @returns {Object} - Analysis of spending patterns
   */
  analyzeSpendingPatterns(expensesByCategory) {
    if (!expensesByCategory || expensesByCategory.length === 0) {
      return {
        highestSpendingCategory: null,
        lowestSpendingCategory: null,
        totalSpending: 0,
      };
    }

    // Sort expenses by amount
    const sortedExpenses = [...expensesByCategory].sort(
      (a, b) => b.total - a.total
    );

    // Calculate total spending
    const totalSpending = expensesByCategory.reduce(
      (total, expense) => total + parseFloat(expense.total),
      0
    );

    return {
      highestSpendingCategory: sortedExpenses[0],
      lowestSpendingCategory: sortedExpenses[sortedExpenses.length - 1],
      totalSpending: parseFloat(totalSpending.toFixed(2)),
    };
  }

  /**
   * Generate category-specific suggestions
   * @param {Array} expensesByCategory - Array of expenses by category
   * @param {number} optimalSpendingLimit - Optimal spending limit
   * @returns {Array} - Array of category-specific suggestions
   */
  generateCategorySuggestions(expensesByCategory, optimalSpendingLimit) {
    if (!expensesByCategory || expensesByCategory.length === 0) {
      return [];
    }

    // Define recommended spending percentages by category
    const recommendedPercentages = {
      Groceries: 15,
      Shopping: 10,
      "Home Rent": 30,
      Transportation: 10,
      Entertainment: 5,
      Utilities: 10,
      Healthcare: 5,
      Education: 10,
      Other: 5,
    };

    // Calculate total spending
    const totalSpending = expensesByCategory.reduce(
      (total, expense) => total + parseFloat(expense.total),
      0
    );

    // Generate suggestions for each category
    const suggestions = expensesByCategory.map((expense) => {
      const category = expense.category;
      const amount = parseFloat(expense.total);
      const percentage = totalSpending > 0 ? (amount / totalSpending) * 100 : 0;
      const recommendedPercentage = recommendedPercentages[category] || 5;

      let suggestion = "";
      if (percentage > recommendedPercentage) {
        suggestion = `Your spending on ${category} is ${percentage.toFixed(
          1
        )}% of your total expenses, which is higher than the recommended ${recommendedPercentage}%. Consider reducing this category.`;
      } else {
        suggestion = `Your spending on ${category} is within the recommended range.`;
      }

      return {
        category,
        amount,
        percentage: parseFloat(percentage.toFixed(2)),
        recommendedPercentage,
        suggestion,
      };
    });

    return suggestions;
  }

  /**
   * Generate overall budget suggestions
   * @param {number} monthlyIncome - User's monthly income
   * @param {number} totalExpenses - User's total expenses
   * @param {number} currentSavings - User's current savings
   * @param {number} savingsRate - User's current savings rate
   * @param {number} recommendedSavingsRate - Recommended savings rate
   * @param {Object} savingsGoal - User's primary savings goal
   * @returns {Array} - Array of overall suggestions
   */
  generateOverallSuggestions(
    monthlyIncome,
    totalExpenses,
    currentSavings,
    savingsRate,
    recommendedSavingsRate,
    savingsGoal
  ) {
    const suggestions = [];

    // Savings rate suggestion
    if (savingsRate < recommendedSavingsRate) {
      suggestions.push({
        type: "savings_rate",
        priority: "high",
        message: `Your current savings rate is ${savingsRate.toFixed(
          1
        )}%, which is below the recommended ${recommendedSavingsRate.toFixed(
          1
        )}%. Try to reduce your expenses by ${(
          (totalExpenses * (recommendedSavingsRate - savingsRate)) /
          100
        ).toFixed(2)} to meet your savings goal.`,
      });
    } else {
      suggestions.push({
        type: "savings_rate",
        priority: "low",
        message: `Great job! Your savings rate of ${savingsRate.toFixed(
          1
        )}% meets or exceeds the recommended rate.`,
      });
    }

    // Savings goal suggestion
    if (savingsGoal) {
      const now = new Date();
      const targetDate = new Date(savingsGoal.target_date);
      const monthsUntilTarget = Math.max(
        1,
        (targetDate.getFullYear() - now.getFullYear()) * 12 +
          (targetDate.getMonth() - now.getMonth())
      );

      const requiredMonthlySavings =
        (savingsGoal.target_amount - savingsGoal.current_amount) /
        monthsUntilTarget;

      if (currentSavings < requiredMonthlySavings) {
        suggestions.push({
          type: "savings_goal",
          priority: "high",
          message: `To reach your savings goal of ${
            savingsGoal.target_amount
          } by ${targetDate.toLocaleDateString()}, you need to save ${requiredMonthlySavings.toFixed(
            2
          )} per month. You're currently saving ${currentSavings.toFixed(
            2
          )} per month.`,
        });
      } else {
        suggestions.push({
          type: "savings_goal",
          priority: "low",
          message: `You're on track to reach your savings goal of ${
            savingsGoal.target_amount
          } by ${targetDate.toLocaleDateString()}.`,
        });
      }
    } else {
      suggestions.push({
        type: "savings_goal",
        priority: "medium",
        message:
          "Consider setting a savings goal to help you save more effectively.",
      });
    }

    // Expense reduction suggestion
    if (totalExpenses > monthlyIncome * 0.8) {
      suggestions.push({
        type: "expense_reduction",
        priority: "medium",
        message:
          "Your expenses are high relative to your income. Look for areas where you can cut back to improve your financial health.",
      });
    }

    return suggestions;
  }
}

module.exports = new BudgetOptimizer();
