// Income management functionality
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

  // Initialize income page
  initIncomePage();

  // Set up event listeners
  setupEventListeners();

  // Load initial data
  loadIncomeData();
});

// Initialize income page
function initIncomePage() {
  // Set current date for date inputs
  const today = new Date().toISOString().split("T")[0];
  const incomeDate = document.getElementById("incomeDate");
  const editIncomeDate = document.getElementById("editIncomeDate");

  if (incomeDate) incomeDate.value = today;
  if (editIncomeDate) editIncomeDate.value = today;

  // Populate month filter
  populateMonthFilter();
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

  // Update income button
  const updateIncomeBtn = document.getElementById("updateIncomeBtn");
  if (updateIncomeBtn) {
    updateIncomeBtn.addEventListener("click", updateIncome);
  }

  // Filter change events
  const monthFilter = document.getElementById("monthFilter");
  if (monthFilter) {
    monthFilter.addEventListener("change", loadIncomeList);
  }

  const sourceFilter = document.getElementById("sourceFilter");
  if (sourceFilter) {
    sourceFilter.addEventListener("change", loadIncomeList);
  }
}

// Load income data
async function loadIncomeData() {
  try {
    // Get current date
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Load monthly income total
    await loadMonthlyIncomeTotal(year, month);

    // Load average income
    await loadAverageIncome();

    // Load income sources count
    await loadIncomeSourcesCount();

    // Load income chart
    await loadIncomeChart();

    // Load income list
    await loadIncomeList();
  } catch (error) {
    console.error("Error loading income data:", error);
    showToast("Error loading income data", "danger");
  }
}

// Load monthly income total
async function loadMonthlyIncomeTotal(year, month) {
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
        "monthlyIncomeTotal"
      ).textContent = `$${data.total.toFixed(2)}`;
    }
  } catch (error) {
    console.error("Error loading monthly income total:", error);
  }
}

// Load average income
async function loadAverageIncome() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/income`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const income = data.income;

      if (income.length > 0) {
        // Calculate average income
        const total = income.reduce(
          (sum, item) => sum + parseFloat(item.amount),
          0
        );
        const average = total / income.length;

        document.getElementById(
          "averageIncome"
        ).textContent = `$${average.toFixed(2)}`;
      }
    }
  } catch (error) {
    console.error("Error loading average income:", error);
  }
}

// Load income sources count
async function loadIncomeSourcesCount() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/income`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const income = data.income;

      if (income.length > 0) {
        // Get unique sources
        const sources = [...new Set(income.map((item) => item.source))];

        document.getElementById("incomeSourcesCount").textContent =
          sources.length;
      }
    }
  } catch (error) {
    console.error("Error loading income sources count:", error);
  }
}

// Load income chart
async function loadIncomeChart() {
  try {
    const token = localStorage.getItem("token");

    // Get data for the last 6 months
    const months = [];
    const incomeData = [];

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
    }

    // Create income chart
    const ctx = document.getElementById("incomeChart").getContext("2d");

    // Destroy existing chart if it exists
    if (window.incomeChartInstance) {
      window.incomeChartInstance.destroy();
    }

    window.incomeChartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: months,
        datasets: [
          {
            label: "Monthly Income",
            data: incomeData,
            backgroundColor: "rgba(75, 192, 192, 0.2)",
            borderColor: "rgba(75, 192, 192, 1)",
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
    console.error("Error loading income chart:", error);
  }
}

// Load income list
async function loadIncomeList() {
  try {
    const token = localStorage.getItem("token");
    const monthFilter = document.getElementById("monthFilter").value;
    const sourceFilter = document.getElementById("sourceFilter").value;

    // Build query string
    let queryString = "";
    if (monthFilter) {
      const [year, month] = monthFilter.split("-");
      queryString += `?year=${year}&month=${month}`;
    }

    // Get income data
    const response = await fetch(`${API_BASE_URL}/income${queryString}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      let income = data.income;

      // Apply source filter if selected
      if (sourceFilter) {
        income = income.filter((item) => item.source === sourceFilter);
      }

      // Display income
      const incomeList = document.getElementById("incomeList");
      const noIncomeMessage = document.getElementById("noIncomeMessage");

      if (income.length > 0) {
        incomeList.innerHTML = "";

        income.forEach((item) => {
          const row = document.createElement("tr");

          row.innerHTML = `
                        <td>${new Date(item.date).toLocaleDateString()}</td>
                        <td>${item.source}</td>
                        <td>$${parseFloat(item.amount).toFixed(2)}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary edit-income-btn" data-id="${
                              item.id
                            }">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger delete-income-btn" data-id="${
                              item.id
                            }">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    `;

          incomeList.appendChild(row);
        });

        // Add event listeners to edit and delete buttons
        document.querySelectorAll(".edit-income-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const incomeId = this.getAttribute("data-id");
            loadIncomeForEdit(incomeId);
          });
        });

        document.querySelectorAll(".delete-income-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const incomeId = this.getAttribute("data-id");
            deleteIncome(incomeId);
          });
        });

        noIncomeMessage.classList.add("d-none");
      } else {
        incomeList.innerHTML = "";
        noIncomeMessage.classList.remove("d-none");
      }
    }
  } catch (error) {
    console.error("Error loading income list:", error);
  }
}

// Load income for edit
async function loadIncomeForEdit(incomeId) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/income/${incomeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const income = data.income;

      // Populate form fields
      document.getElementById("editIncomeId").value = income.id;
      document.getElementById("editIncomeSource").value = income.source;
      document.getElementById("editIncomeAmount").value = income.amount;
      document.getElementById("editIncomeDate").value = income.date;

      // Show modal
      const modal = new bootstrap.Modal(
        document.getElementById("editIncomeModal")
      );
      modal.show();
    } else {
      showToast("Failed to load income details", "danger");
    }
  } catch (error) {
    console.error("Error loading income for edit:", error);
    showToast("An error occurred while loading income details", "danger");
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

      // Reload income data
      loadIncomeData();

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

// Update income
async function updateIncome() {
  try {
    const incomeId = document.getElementById("editIncomeId").value;
    const source = document.getElementById("editIncomeSource").value;
    const amount = parseFloat(
      document.getElementById("editIncomeAmount").value
    );
    const date = document.getElementById("editIncomeDate").value;

    if (!source || !amount || !date) {
      showToast("Please fill in all fields", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/income/${incomeId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ source, amount, date }),
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("editIncomeModal")
      );
      modal.hide();

      // Reload income data
      loadIncomeData();

      // Show success message
      showToast("Income updated successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to update income", "danger");
    }
  } catch (error) {
    console.error("Error updating income:", error);
    showToast("An error occurred while updating income", "danger");
  }
}

// Delete income
async function deleteIncome(incomeId) {
  if (!confirm("Are you sure you want to delete this income record?")) {
    return;
  }

  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/income/${incomeId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      // Reload income data
      loadIncomeData();

      // Show success message
      showToast("Income deleted successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to delete income", "danger");
    }
  } catch (error) {
    console.error("Error deleting income:", error);
    showToast("An error occurred while deleting income", "danger");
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
