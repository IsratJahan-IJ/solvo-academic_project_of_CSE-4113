// Budget suggestions functionality
document.addEventListener("DOMContentLoaded", function () {
  // Check if user is authenticated
  auth.requireAuth();

  // Set user name in navigation
  const currentUser = auth.getCurrentUser();
  if (currentUser) {
    document.getElementById("userName").textContent = currentUser.fullName;
  }

  // Set up logout button
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", auth.logout);
  }

  // Initialize suggestions page
  initSuggestionsPage();

  // Set up event listeners
  setupEventListeners();

  // Load initial data
  loadInitialData();
});

// Initialize suggestions page
function initSuggestionsPage() {
  // Populate month filter
  populateMonthFilter();

  // Set current month as default
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${(now.getMonth() + 1)
    .toString()
    .padStart(2, "0")}`;
  const monthFilter = document.getElementById("monthFilter");
  if (monthFilter) {
    monthFilter.value = currentMonth;
  }
}

// Set up event listeners
function setupEventListeners() {
  // Generate suggestions button
  const generateSuggestionsBtn = document.getElementById(
    "generateSuggestionsBtn"
  );
  if (generateSuggestionsBtn) {
    generateSuggestionsBtn.addEventListener("click", generateSuggestions);
  }

  // Month filter change
  const monthFilter = document.getElementById("monthFilter");
  if (monthFilter) {
    monthFilter.addEventListener("change", function () {
      if (this.value) {
        generateSuggestions();
      }
    });
  }
}

// Load initial data
async function loadInitialData() {
  try {
    // Generate suggestions for current month
    await generateSuggestions();
  } catch (error) {
    console.error("Error loading initial data:", error);
    showToast("Error loading initial data", "danger");
  }
}

// Generate suggestions
async function generateSuggestions() {
  try {
    const monthFilter = document.getElementById("monthFilter").value;

    if (!monthFilter) {
      showToast("Please select a month", "warning");
      return;
    }

    const [year, month] = monthFilter.split("-");

    // Get optimal spending limit
    await getOptimalSpendingLimit(year, month);

    // Get budget suggestions
    await getBudgetSuggestions(year, month);
  } catch (error) {
    console.error("Error generating suggestions:", error);
    showToast("Error generating suggestions", "danger");
  }
}

// Get optimal spending limit
async function getOptimalSpendingLimit(year, month) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_BASE_URL}/suggestions/optimal-limit?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      document.getElementById(
        "optimalSpendingLimit"
      ).textContent = `$${data.optimalSpendingLimit.toFixed(2)}`;
    }
  } catch (error) {
    console.error("Error getting optimal spending limit:", error);
  }
}

// Get budget suggestions
async function getBudgetSuggestions(year, month) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_BASE_URL}/suggestions/budget?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();

      // Update budget overview
      document.getElementById(
        "monthlyIncome"
      ).textContent = `$${data.monthlyIncome.toFixed(2)}`;
      document.getElementById(
        "monthlyExpenses"
      ).textContent = `$${data.monthlyExpenses.toFixed(2)}`;
      document.getElementById(
        "currentSavings"
      ).textContent = `$${data.currentSavings.toFixed(2)}`;

      // Create savings rate comparison chart
      createSavingsRateChart(data.savingsRate, data.recommendedSavingsRate);

      // Create spending analysis chart
      createSpendingAnalysisChart(data.spendingAnalysis);

      // Display overall suggestions
      displayOverallSuggestions(data.overallSuggestions);

      // Display category suggestions
      displayCategorySuggestions(data.categorySuggestions);
    }
  } catch (error) {
    console.error("Error getting budget suggestions:", error);
  }
}

// Create savings rate comparison chart
function createSavingsRateChart(currentRate, recommendedRate) {
  const ctx = document.getElementById("savingsRateChart").getContext("2d");

  // Destroy existing chart if it exists
  if (window.savingsRateChartInstance) {
    window.savingsRateChartInstance.destroy();
  }

  window.savingsRateChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Current Savings Rate", "Recommended Savings Rate"],
      datasets: [
        {
          label: "Savings Rate (%)",
          data: [currentRate, recommendedRate],
          backgroundColor: [
            currentRate >= recommendedRate
              ? "rgba(75, 192, 192, 0.6)"
              : "rgba(255, 99, 132, 0.6)",
            "rgba(54, 162, 235, 0.6)",
          ],
          borderColor: [
            currentRate >= recommendedRate
              ? "rgba(75, 192, 192, 1)"
              : "rgba(255, 99, 132, 1)",
            "rgba(54, 162, 235, 1)",
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
        },
      },
    },
  });
}

// Create spending analysis chart
function createSpendingAnalysis(spendingAnalysis) {
  if (!spendingAnalysis || !spendingAnalysis.totalSpending) {
    return;
  }

  const ctx = document.getElementById("spendingAnalysisChart").getContext("2d");

  // Destroy existing chart if it exists
  if (window.spendingAnalysisChartInstance) {
    window.spendingAnalysisChartInstance.destroy();
  }

  window.spendingAnalysisChartInstance = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Highest Spending Category", "Other Categories"],
      datasets: [
        {
          data: [
            spendingAnalysis.highestSpendingCategory
              ? spendingAnalysis.highestSpendingCategory.total
              : 0,
            spendingAnalysis.totalSpending -
              (spendingAnalysis.highestSpendingCategory
                ? spendingAnalysis.highestSpendingCategory.total
                : 0),
          ],
          backgroundColor: [
            "rgba(255, 99, 132, 0.6)",
            "rgba(201, 203, 207, 0.6)",
          ],
          borderColor: ["rgba(255, 99, 132, 1)", "rgba(201, 203, 207, 1)"],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const label = context.label || "";
              const value = "$" + context.raw.toFixed(2);
              const percentage =
                ((context.raw / spendingAnalysis.totalSpending) * 100).toFixed(
                  1
                ) + "%";
              return `${label}: ${value} (${percentage})`;
            },
          },
        },
      },
    },
  });
}

// Display overall suggestions
function displayOverallSuggestions(suggestions) {
  const container = document.getElementById("overallSuggestions");

  if (!suggestions || suggestions.length === 0) {
    container.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="bi bi-lightbulb" style="font-size: 3rem;"></i>
                <p class="mt-3">No suggestions available at this time.</p>
            </div>
        `;
    return;
  }

  container.innerHTML = "";

  suggestions.forEach((suggestion) => {
    const priorityClass =
      suggestion.priority === "high"
        ? "high-priority"
        : suggestion.priority === "medium"
        ? "medium-priority"
        : "low-priority";

    const suggestionCard = document.createElement("div");
    suggestionCard.className = `card suggestion-card ${priorityClass} mb-3`;

    suggestionCard.innerHTML = `
            <div class="card-body">
                <div class="d-flex align-items-center">
                    <div class="me-3">
                        <i class="bi ${
                          suggestion.priority === "high"
                            ? "bi-exclamation-triangle-fill text-danger"
                            : suggestion.priority === "medium"
                            ? "bi-info-circle-fill text-warning"
                            : "bi-check-circle-fill text-success"
                        }" style="font-size: 1.5rem;"></i>
                    </div>
                    <div>
                        <h6 class="card-title mb-1">${
                          suggestion.type === "savings_rate"
                            ? "Savings Rate"
                            : suggestion.type === "savings_goal"
                            ? "Savings Goal"
                            : "Expense Reduction"
                        }</h6>
                        <p class="card-text mb-0">${suggestion.message}</p>
                    </div>
                </div>
            </div>
        `;

    container.appendChild(suggestionCard);
  });
}

// Display category suggestions
function displayCategorySuggestions(suggestions) {
  const container = document.getElementById("categorySuggestions");

  if (!suggestions || suggestions.length === 0) {
    container.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="bi bi-tags" style="font-size: 3rem;"></i>
                <p class="mt-3">No category suggestions available at this time.</p>
            </div>
        `;
    return;
  }

  container.innerHTML = "";

  suggestions.forEach((suggestion) => {
    const suggestionCard = document.createElement("div");
    suggestionCard.className = "card mb-3";

    suggestionCard.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <h6 class="card-title mb-0">${suggestion.category}</h6>
                    <span class="badge bg-primary">${suggestion.percentage.toFixed(
                      1
                    )}%</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="text-muted">Current Spending</span>
                    <span>$${suggestion.amount.toFixed(2)}</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="text-muted">Recommended</span>
                    <span>${suggestion.recommendedPercentage}%</span>
                </div>
                <div class="progress mb-2">
                    <div class="progress-bar ${
                      suggestion.percentage > suggestion.recommendedPercentage
                        ? "bg-danger"
                        : "bg-success"
                    }" 
                         role="progressbar" style="width: ${Math.min(
                           suggestion.percentage,
                           100
                         )}%" 
                         aria-valuenow="${
                           suggestion.percentage
                         }" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
                <p class="card-text mb-0">${suggestion.suggestion}</p>
            </div>
        `;

    container.appendChild(suggestionCard);
  });
}

// Populate month filter
function populateMonthFilter() {
  const monthFilter = document.getElementById("monthFilter");
  if (!monthFilter) return;

  // Get current date
  const now = new Date();

  // Add options for the last 12 months
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const monthName = date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const option = document.createElement("option");
    option.value = `${year}-${month}`;
    option.textContent = monthName;

    // Select current month
    if (i === 0) {
      option.selected = true;
    }

    monthFilter.appendChild(option);
  }
}

// Show toast notification
function showToast(message, type = "info") {
  const toastElement = document.getElementById("alertToast");
  const toastMessage = document.getElementById("toastMessage");

  toastMessage.textContent = message;

  // Set toast class based on type
  toastElement.className = `toast text-white bg-${type}`;

  // Show toast
  const toast = new bootstrap.Toast(toastElement);
  toast.show();
}
