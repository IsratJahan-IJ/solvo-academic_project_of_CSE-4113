// Expense tracking functionality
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

  // Initialize expense page
  initExpensePage();

  // Set up event listeners
  setupEventListeners();

  // Load initial data
  loadExpenseData();
});

// Initialize expense page
function initExpensePage() {
  // Set current date for date inputs
  const today = new Date().toISOString().split("T")[0];
  const expenseDate = document.getElementById("expenseDate");
  const editExpenseDate = document.getElementById("editExpenseDate");

  if (expenseDate) expenseDate.value = today;
  if (editExpenseDate) editExpenseDate.value = today;

  // Populate month filter
  populateMonthFilter();
}

// Set up event listeners
function setupEventListeners() {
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

  // Update expense button
  const updateExpenseBtn = document.getElementById("updateExpenseBtn");
  if (updateExpenseBtn) {
    updateExpenseBtn.addEventListener("click", updateExpense);
  }

  // Filter change events
  const monthFilter = document.getElementById("monthFilter");
  if (monthFilter) {
    monthFilter.addEventListener("change", loadExpenseData);
  }

  const categoryFilter = document.getElementById("categoryFilter");
  if (categoryFilter) {
    categoryFilter.addEventListener("change", loadExpenseData);
  }
}

// Load expense data
async function loadExpenseData() {
  try {
    // Get current date
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Load monthly expense total
    await loadMonthlyExpenseTotal(year, month);

    // Load average expenses
    await loadAverageExpenses();

    // Load highest spending category
    await loadHighestSpendingCategory(year, month);

    // Load expense charts
    await loadExpenseCategoryChart(year, month);
    await loadExpenseTrendChart();

    // Load expense list
    await loadExpenseList();
  } catch (error) {
    console.error("Error loading expense data:", error);
    showToast("Error loading expense data", "danger");
  }
}

// Load monthly expense total
async function loadMonthlyExpenseTotal(year, month) {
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
        "monthlyExpenseTotal"
      ).textContent = `$${data.total.toFixed(2)}`;
    }
  } catch (error) {
    console.error("Error loading monthly expense total:", error);
  }
}

// Load average expenses
async function loadAverageExpenses() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const expenses = data.expenses;

      if (expenses.length > 0) {
        // Calculate average expenses
        const total = expenses.reduce(
          (sum, item) => sum + parseFloat(item.amount),
          0
        );
        const average = total / expenses.length;

        document.getElementById(
          "averageExpenses"
        ).textContent = `$${average.toFixed(2)}`;
      }
    }
  } catch (error) {
    console.error("Error loading average expenses:", error);
  }
}

// Load highest spending category
async function loadHighestSpendingCategory(year, month) {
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

      if (expensesByCategory.length > 0) {
        // Find category with highest spending
        const highestCategory = expensesByCategory.reduce((max, item) =>
          parseFloat(item.total) > parseFloat(max.total) ? item : max
        );

        document.getElementById("highestCategory").textContent =
          highestCategory.category;
      }
    }
  } catch (error) {
    console.error("Error loading highest spending category:", error);
  }
}

// Load expense category chart
async function loadExpenseCategoryChart(year, month) {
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

      // Create expense category chart
      const ctx = document
        .getElementById("expenseCategoryChart")
        .getContext("2d");

      // Destroy existing chart if it exists
      if (window.expenseCategoryChartInstance) {
        window.expenseCategoryChartInstance.destroy();
      }

      window.expenseCategoryChartInstance = new Chart(ctx, {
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
    console.error("Error loading expense category chart:", error);
  }
}

// Load expense trend chart
async function loadExpenseTrendChart() {
  try {
    const token = localStorage.getItem("token");

    // Get data for the last 6 months
    const months = [];
    const expenseData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const chartYear = date.getFullYear();
      const chartMonth = date.getMonth() + 1;

      // Format month name
      const monthName = date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      months.push(monthName);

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

    // Create expense trend chart
    const ctx = document.getElementById("expenseTrendChart").getContext("2d");

    // Destroy existing chart if it exists
    if (window.expenseTrendChartInstance) {
      window.expenseTrendChartInstance.destroy();
    }

    window.expenseTrendChartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: months,
        datasets: [
          {
            label: "Monthly Expenses",
            data: expenseData,
            backgroundColor: "rgba(255, 99, 132, 0.2)",
            borderColor: "rgba(255, 99, 132, 1)",
            borderWidth: 2,
            tension: 0.4,
            fill: true,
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
    console.error("Error loading expense trend chart:", error);
  }
}

// Load expense list
async function loadExpenseList() {
  try {
    const token = localStorage.getItem("token");
    const monthFilter = document.getElementById("monthFilter").value;
    const categoryFilter = document.getElementById("categoryFilter").value;

    // Build query string
    let queryString = "";
    if (monthFilter) {
      const [year, month] = monthFilter.split("-");
      queryString += `?year=${year}&month=${month}`;
    }

    // Get expense data
    const response = await fetch(`${API_BASE_URL}/expenses${queryString}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      let expenses = data.expenses;

      // Apply category filter if selected
      if (categoryFilter) {
        expenses = expenses.filter((item) => item.category === categoryFilter);
      }

      // Display expenses
      const expenseList = document.getElementById("expenseList");
      const noExpenseMessage = document.getElementById("noExpenseMessage");

      if (expenses.length > 0) {
        expenseList.innerHTML = "";

        expenses.forEach((item) => {
          const row = document.createElement("tr");

          row.innerHTML = `
                        <td>${new Date(item.date).toLocaleDateString()}</td>
                        <td>${item.category}</td>
                        <td>${item.description || "-"}</td>
                        <td>$${parseFloat(item.amount).toFixed(2)}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary edit-expense-btn" data-id="${
                              item.id
                            }">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger delete-expense-btn" data-id="${
                              item.id
                            }">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    `;

          expenseList.appendChild(row);
        });

        // Add event listeners to edit and delete buttons
        document.querySelectorAll(".edit-expense-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const expenseId = this.getAttribute("data-id");
            loadExpenseForEdit(expenseId);
          });
        });

        document.querySelectorAll(".delete-expense-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const expenseId = this.getAttribute("data-id");
            deleteExpense(expenseId);
          });
        });

        noExpenseMessage.classList.add("d-none");
      } else {
        expenseList.innerHTML = "";
        noExpenseMessage.classList.remove("d-none");
      }
    }
  } catch (error) {
    console.error("Error loading expense list:", error);
  }
}

// Load expense for edit
async function loadExpenseForEdit(expenseId) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const expense = data.expense;

      // Populate form fields
      document.getElementById("editExpenseId").value = expense.id;
      document.getElementById("editExpenseCategory").value = expense.category;
      document.getElementById("editExpenseAmount").value = expense.amount;
      document.getElementById("editExpenseDescription").value =
        expense.description || "";
      document.getElementById("editExpenseDate").value = expense.date;

      // Show modal
      const modal = new bootstrap.Modal(
        document.getElementById("editExpenseModal")
      );
      modal.show();
    } else {
      showToast("Failed to load expense details", "danger");
    }
  } catch (error) {
    console.error("Error loading expense for edit:", error);
    showToast("An error occurred while loading expense details", "danger");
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

      // Reload expense data
      loadExpenseData();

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

// Update expense
async function updateExpense() {
  try {
    const expenseId = document.getElementById("editExpenseId").value;
    const category = document.getElementById("editExpenseCategory").value;
    const amount = parseFloat(
      document.getElementById("editExpenseAmount").value
    );
    const description = document.getElementById("editExpenseDescription").value;
    const date = document.getElementById("editExpenseDate").value;

    if (!category || !amount || !date) {
      showToast("Please fill in all required fields", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ category, amount, description, date }),
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("editExpenseModal")
      );
      modal.hide();

      // Reload expense data
      loadExpenseData();

      // Show success message
      showToast("Expense updated successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to update expense", "danger");
    }
  } catch (error) {
    console.error("Error updating expense:", error);
    showToast("An error occurred while updating expense", "danger");
  }
}

// Delete expense
async function deleteExpense(expenseId) {
  if (!confirm("Are you sure you want to delete this expense record?")) {
    return;
  }

  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      // Reload expense data
      loadExpenseData();

      // Show success message
      showToast("Expense deleted successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to delete expense", "danger");
    }
  } catch (error) {
    console.error("Error deleting expense:", error);
    showToast("An error occurred while deleting expense", "danger");
  }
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
