// Dashboard functionality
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

  // Initialize dashboard
  initDashboard();

  // Set up event listeners
  setupEventListeners();

  // Load initial data
  loadDashboardData();
});

// Initialize dashboard
function initDashboard() {
  // Set current date for date inputs
  const today = new Date().toISOString().split("T")[0];
  const incomeDate = document.getElementById("incomeDate");
  const expenseDate = document.getElementById("expenseDate");

  if (incomeDate) incomeDate.value = today;
  if (expenseDate) expenseDate.value = today;
}

// Set up event listeners
function setupEventListeners() {
  // Add income button
  const addIncomeBtn = document.getElementById("addIncomeBtn");
  if (addIncomeBtn) {
    addIncomeBtn.addEventListener("click", () => {
      const modal = new bootstrap.Modal(
        document.getElementById("addIncomeModal")
      );
      modal.show();
    });
  }

  // Save income button
  const saveIncomeBtn = document.getElementById("saveIncomeBtn");
  if (saveIncomeBtn) {
    saveIncomeBtn.addEventListener("click", saveIncome);
  }

  // Add expense button
  const addExpenseBtn = document.getElementById("addExpenseBtn");
  if (addExpenseBtn) {
    addExpenseBtn.addEventListener("click", () => {
      const modal = new bootstrap.Modal(
        document.getElementById("addExpenseModal")
      );
      modal.show();
    });
  }

  // Save expense button
  const saveExpenseBtn = document.getElementById("saveExpenseBtn");
  if (saveExpenseBtn) {
    saveExpenseBtn.addEventListener("click", saveExpense);
  }

  // View suggestions button
  const viewSuggestionsBtn = document.getElementById("viewSuggestionsBtn");
  if (viewSuggestionsBtn) {
    viewSuggestionsBtn.addEventListener("click", () => {
      window.location.href = "suggestions.html";
    });
  }

  // Update savings button
  const updateSavingsBtn = document.getElementById("updateSavingsBtn");
  if (updateSavingsBtn) {
    updateSavingsBtn.addEventListener("click", loadSavingsGoals);
  }

  // Update savings amount button
  const updateSavingsAmountBtn = document.getElementById(
    "updateSavingsAmountBtn"
  );
  if (updateSavingsAmountBtn) {
    updateSavingsAmountBtn.addEventListener("click", updateSavingsAmount);
  }

  // Refresh transactions button
  const refreshTransactions = document.getElementById("refreshTransactions");
  if (refreshTransactions) {
    refreshTransactions.addEventListener("click", loadRecentTransactions);
  }
}

// Load dashboard data
async function loadDashboardData() {
  try {
    // Get current date
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Load monthly income
    await loadMonthlyIncome(year, month);

    // Load monthly expenses
    await loadMonthlyExpenses(year, month);

    // Load savings goals
    await loadSavingsGoals();

    // Load expense breakdown
    await loadExpenseBreakdown(year, month);

    // Load income vs expenses chart
    await loadIncomeExpenseChart(year, month);

    // Load recent transactions
    await loadRecentTransactions();
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    showToast("Error loading dashboard data", "danger");
  }
}

// Load monthly income
async function loadMonthlyIncome(year, month) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_BASE_URL}/income/monthly/total?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      document.getElementById(
        "monthlyIncome"
      ).textContent = `$${data.total.toFixed(2)}`;
    }
  } catch (error) {
    console.error("Error loading monthly income:", error);
  }
}

// Load monthly expenses
async function loadMonthlyExpenses(year, month) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_BASE_URL}/expenses/monthly/total?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      document.getElementById(
        "monthlyExpenses"
      ).textContent = `$${data.total.toFixed(2)}`;

      // Calculate current savings
      const monthlyIncome = parseFloat(
        document.getElementById("monthlyIncome").textContent.replace("$", "")
      );
      const currentSavings = monthlyIncome - data.total;
      document.getElementById(
        "currentSavings"
      ).textContent = `$${currentSavings.toFixed(2)}`;
    }
  } catch (error) {
    console.error("Error loading monthly expenses:", error);
  }
}

// Load savings goals
async function loadSavingsGoals() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/savings`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const goals = data.goals;

      if (goals.length > 0) {
        // Get the first (primary) goal
        const primaryGoal = goals[0];

        // Calculate progress percentage
        const progress =
          (primaryGoal.current_amount / primaryGoal.target_amount) * 100;

        // Update progress bar
        const progressBar = document.getElementById("savingsProgress");
        progressBar.style.width = `${progress}%`;
        progressBar.textContent = `${progress.toFixed(1)}%`;
        progressBar.setAttribute("aria-valuenow", progress);

        // Populate savings goal select in modal
        const savingsGoalSelect = document.getElementById("savingsGoalSelect");
        if (savingsGoalSelect) {
          savingsGoalSelect.innerHTML =
            '<option value="">Select a savings goal</option>';

          goals.forEach((goal) => {
            const option = document.createElement("option");
            option.value = goal.id;
            option.textContent = `$${goal.target_amount} by ${new Date(
              goal.target_date
            ).toLocaleDateString()}`;
            savingsGoalSelect.appendChild(option);
          });
        }
      }
    }
  } catch (error) {
    console.error("Error loading savings goals:", error);
  }
}

// Load expense breakdown
async function loadExpenseBreakdown(year, month) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_BASE_URL}/expenses/monthly/by-category?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      const expensesByCategory = data.expensesByCategory;

      // Create expense chart
      const ctx = document.getElementById("expenseChart").getContext("2d");

      // Destroy existing chart if it exists
      if (window.expenseChartInstance) {
        window.expenseChartInstance.destroy();
      }

      window.expenseChartInstance = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: expensesByCategory.map((expense) => expense.category),
          datasets: [
            {
              data: expensesByCategory.map((expense) => expense.total),
              backgroundColor: [
                "#FF6384",
                "#36A2EB",
                "#FFCE56",
                "#4BC0C0",
                "#9966FF",
                "#FF9F40",
                "#FF6384",
                "#C9CBCF",
                "#4BC0C0",
              ],
              hoverOffset: 4,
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
          },
        },
      });
    }
  } catch (error) {
    console.error("Error loading expense breakdown:", error);
  }
}

// Load income vs expenses chart
async function loadIncomeExpenseChart(year, month) {
  try {
    const token = localStorage.getItem("token");

    // Get data for the last 6 months
    const months = [];
    const incomeData = [];
    const expenseData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(year, month - i - 1, 1);
      const chartYear = date.getFullYear();
      const chartMonth = date.getMonth() + 1;

      // Format month name
      const monthName = date.toLocaleDateString("en-US", { month: "short" });
      months.push(monthName);

      // Get income data
      const incomeResponse = await fetch(
        `${API_BASE_URL}/income/monthly/total?year=${chartYear}&month=${chartMonth}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (incomeResponse.ok) {
        const incomeDataResult = await incomeResponse.json();
        incomeData.push(incomeDataResult.total);
      } else {
        incomeData.push(0);
      }

      // Get expense data
      const expenseResponse = await fetch(
        `${API_BASE_URL}/expenses/monthly/total?year=${chartYear}&month=${chartMonth}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (expenseResponse.ok) {
        const expenseDataResult = await expenseResponse.json();
        expenseData.push(expenseDataResult.total);
      } else {
        expenseData.push(0);
      }
    }

    // Create income vs expenses chart
    const ctx = document.getElementById("incomeExpenseChart").getContext("2d");

    // Destroy existing chart if it exists
    if (window.incomeExpenseChartInstance) {
      window.incomeExpenseChartInstance.destroy();
    }

    window.incomeExpenseChartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: months,
        datasets: [
          {
            label: "Income",
            data: incomeData,
            backgroundColor: "rgba(75, 192, 192, 0.6)",
            borderColor: "rgba(75, 192, 192, 1)",
            borderWidth: 1,
          },
          {
            label: "Expenses",
            data: expenseData,
            backgroundColor: "rgba(255, 99, 132, 0.6)",
            borderColor: "rgba(255, 99, 132, 1)",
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
          },
        },
      },
    });
  } catch (error) {
    console.error("Error loading income vs expenses chart:", error);
  }
}

// Load recent transactions
async function loadRecentTransactions() {
  try {
    const token = localStorage.getItem("token");

    // Get recent income
    const incomeResponse = await fetch(`${API_BASE_URL}/income`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Get recent expenses
    const expenseResponse = await fetch(`${API_BASE_URL}/expenses`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (incomeResponse.ok && expenseResponse.ok) {
      const incomeData = await incomeResponse.json();
      const expenseData = await expenseResponse.json();

      // Combine and sort transactions
      const transactions = [
        ...incomeData.income.map((item) => ({
          ...item,
          type: "income",
          category: item.source,
        })),
        ...expenseData.expenses.map((item) => ({
          ...item,
          type: "expense",
          category: item.category,
          description: item.description || "",
        })),
      ]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);

      // Display transactions
      const transactionsTable = document.getElementById("recentTransactions");
      const noTransactionsMessage = document.getElementById(
        "noTransactionsMessage"
      );

      if (transactions.length > 0) {
        transactionsTable.innerHTML = "";

        transactions.forEach((transaction) => {
          const row = document.createElement("tr");

          const typeClass =
            transaction.type === "income" ? "text-success" : "text-danger";
          const typeIcon =
            transaction.type === "income"
              ? "bi-arrow-up-circle"
              : "bi-arrow-down-circle";
          const amountPrefix = transaction.type === "income" ? "+" : "-";

          row.innerHTML = `
                        <td>${new Date(
                          transaction.date
                        ).toLocaleDateString()}</td>
                        <td><i class="bi ${typeIcon} ${typeClass}"></i> ${
            transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)
          }</td>
                        <td>${transaction.category}</td>
                        <td>${transaction.description || "-"}</td>
                        <td class="${typeClass}">${amountPrefix}$${transaction.amount.toFixed(
            2
          )}</td>
                    `;

          transactionsTable.appendChild(row);
        });

        noTransactionsMessage.classList.add("d-none");
      } else {
        transactionsTable.innerHTML = "";
        noTransactionsMessage.classList.remove("d-none");
      }
    }
  } catch (error) {
    console.error("Error loading recent transactions:", error);
  }
}

// Save income
async function saveIncome() {
  try {
    const source = document.getElementById("incomeSource").value;
    const amount = parseFloat(document.getElementById("incomeAmount").value);
    const date = document.getElementById("incomeDate").value;

    if (!source || !amount || !date) {
      showToast("Please fill in all fields", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/income`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ source, amount, date }),
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("addIncomeModal")
      );
      modal.hide();

      // Reset form
      document.getElementById("addIncomeForm").reset();

      // Reload dashboard data
      loadDashboardData();

      // Show success message
      showToast("Income added successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to add income", "danger");
    }
  } catch (error) {
    console.error("Error saving income:", error);
    showToast("An error occurred while adding income", "danger");
  }
}

// Save expense
async function saveExpense() {
  try {
    const category = document.getElementById("expenseCategory").value;
    const amount = parseFloat(document.getElementById("expenseAmount").value);
    const description = document.getElementById("expenseDescription").value;
    const date = document.getElementById("expenseDate").value;

    if (!category || !amount || !date) {
      showToast("Please fill in all required fields", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ category, amount, description, date }),
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("addExpenseModal")
      );
      modal.hide();

      // Reset form
      document.getElementById("addExpenseForm").reset();

      // Reload dashboard data
      loadDashboardData();

      // Show success message
      showToast("Expense added successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to add expense", "danger");
    }
  } catch (error) {
    console.error("Error saving expense:", error);
    showToast("An error occurred while adding expense", "danger");
  }
}

// Update savings amount
async function updateSavingsAmount() {
  try {
    const goalId = document.getElementById("savingsGoalSelect").value;
    const currentAmount = parseFloat(
      document.getElementById("currentSavingsAmount").value
    );

    if (!goalId || isNaN(currentAmount)) {
      showToast(
        "Please select a savings goal and enter a valid amount",
        "danger"
      );
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/savings/${goalId}/current`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: currentAmount }),
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("updateSavingsModal")
      );
      modal.hide();

      // Reset form
      document.getElementById("updateSavingsForm").reset();

      // Reload dashboard data
      loadDashboardData();

      // Show success message
      showToast("Savings updated successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to update savings", "danger");
    }
  } catch (error) {
    console.error("Error updating savings:", error);
    showToast("An error occurred while updating savings", "danger");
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
