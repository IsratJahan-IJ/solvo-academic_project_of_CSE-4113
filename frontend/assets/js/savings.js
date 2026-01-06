// Savings goals functionality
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

  // Initialize savings page
  initSavingsPage();

  // Set up event listeners
  setupEventListeners();

  // Load initial data
  loadSavingsData();
});

// Initialize savings page
function initSavingsPage() {
  // Set minimum date for target date input to today
  const today = new Date().toISOString().split("T")[0];
  const targetDate = document.getElementById("targetDate");
  if (targetDate) {
    targetDate.min = today;
  }
}

// Set up event listeners
function setupEventListeners() {
  // Add savings goal button
  const addSavingsGoalBtn = document.getElementById("addSavingsGoalBtn");
  if (addSavingsGoalBtn) {
    addSavingsGoalBtn.addEventListener("click", () => {
      const modal = new bootstrap.Modal(
        document.getElementById("addSavingsGoalModal")
      );
      modal.show();
    });
  }

  // Save savings goal button
  const saveSavingsGoalBtn = document.getElementById("saveSavingsGoalBtn");
  if (saveSavingsGoalBtn) {
    saveSavingsGoalBtn.addEventListener("click", saveSavingsGoal);
  }

  // Update savings amount button
  const updateSavingsAmountBtn = document.getElementById(
    "updateSavingsAmountBtn"
  );
  if (updateSavingsAmountBtn) {
    updateSavingsAmountBtn.addEventListener("click", updateSavingsAmount);
  }
}

// Load savings data
async function loadSavingsData() {
  try {
    // Load savings goals
    await loadSavingsGoals();

    // Load savings chart
    await loadSavingsChart();
  } catch (error) {
    console.error("Error loading savings data:", error);
    showToast("Error loading savings data", "danger");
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

      // Calculate total savings
      let totalSavings = 0;
      goals.forEach((goal) => {
        totalSavings += parseFloat(goal.current_amount);
      });

      // Update summary cards
      document.getElementById(
        "totalSavings"
      ).textContent = `$${totalSavings.toFixed(2)}`;
      document.getElementById("activeGoals").textContent = goals.length;

      // Calculate monthly savings rate
      await calculateSavingsRate();

      // Display savings goals
      const savingsGoalsContainer = document.getElementById(
        "savingsGoalsContainer"
      );
      const noSavingsGoalsMessage = document.getElementById(
        "noSavingsGoalsMessage"
      );

      if (goals.length > 0) {
        savingsGoalsContainer.innerHTML = "";

        goals.forEach((goal) => {
          const progress = (goal.current_amount / goal.target_amount) * 100;
          const daysLeft = Math.ceil(
            (new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24)
          );
          const isOverdue = daysLeft < 0;

          const goalCard = document.createElement("div");
          goalCard.className = "col-md-6 col-lg-4 mb-4";

          goalCard.innerHTML = `
                        <div class="card savings-goal-card">
                            <div class="savings-goal-header bg-primary">
                                <h5 class="mb-0">${
                                  goal.target_amount >= 1000
                                    ? `$${(goal.target_amount / 1000).toFixed(
                                        1
                                      )}k`
                                    : `$${goal.target_amount}`
                                }</h5>
                                <p class="mb-0">by ${new Date(
                                  goal.target_date
                                ).toLocaleDateString()}</p>
                            </div>
                            <div class="savings-goal-body">
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Progress</span>
                                    <span>${progress.toFixed(1)}%</span>
                                </div>
                                <div class="progress mb-3">
                                    <div class="progress-bar ${
                                      isOverdue ? "bg-danger" : "bg-success"
                                    }" role="progressbar" style="width: ${progress}%" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"></div>
                                </div>
                                <div class="d-flex justify-content-between mb-3">
                                    <span>Current: $${parseFloat(
                                      goal.current_amount
                                    ).toFixed(2)}</span>
                                    <span>Target: $${parseFloat(
                                      goal.target_amount
                                    ).toFixed(2)}</span>
                                </div>
                                <div class="d-flex justify-content-between">
                                    <span class="${
                                      isOverdue ? "text-danger" : "text-muted"
                                    }">
                                        ${
                                          isOverdue
                                            ? `Overdue by ${Math.abs(
                                                daysLeft
                                              )} days`
                                            : `${daysLeft} days left`
                                        }
                                    </span>
                                    <div>
                                        <button class="btn btn-sm btn-outline-primary update-savings-btn" data-id="${
                                          goal.id
                                        }" data-current="${
            goal.current_amount
          }" data-target="${goal.target_amount}" data-date="${
            goal.target_date
          }">
                                            Update
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;

          savingsGoalsContainer.appendChild(goalCard);
        });

        // Add event listeners to update buttons
        document.querySelectorAll(".update-savings-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const goalId = this.getAttribute("data-id");
            const currentAmount = this.getAttribute("data-current");
            const targetAmount = this.getAttribute("data-target");
            const targetDate = this.getAttribute("data-date");

            // Populate update modal
            document.getElementById("updateGoalId").value = goalId;
            document.getElementById(
              "updateGoalName"
            ).value = `$${targetAmount} by ${new Date(
              targetDate
            ).toLocaleDateString()}`;
            document.getElementById("updateCurrentAmount").value =
              currentAmount;

            // Show modal
            const modal = new bootstrap.Modal(
              document.getElementById("updateSavingsModal")
            );
            modal.show();
          });
        });

        noSavingsGoalsMessage.classList.add("d-none");
      } else {
        savingsGoalsContainer.innerHTML = "";
        noSavingsGoalsMessage.classList.remove("d-none");
      }
    }
  } catch (error) {
    console.error("Error loading savings goals:", error);
  }
}

// Calculate savings rate
async function calculateSavingsRate() {
  try {
    // Get current date
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Get monthly income
    const token = localStorage.getItem("token");
    const incomeResponse = await fetch(
      `${API_BASE_URL}/income/monthly/total?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Get monthly expenses
    const expenseResponse = await fetch(
      `${API_BASE_URL}/expenses/monthly/total?year=${year}&month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (incomeResponse.ok && expenseResponse.ok) {
      const incomeData = await incomeResponse.json();
      const expenseData = await expenseResponse.json();

      const monthlyIncome = incomeData.total;
      const monthlyExpenses = expenseData.total;

      if (monthlyIncome > 0) {
        const savingsRate =
          ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100;
        document.getElementById(
          "savingsRate"
        ).textContent = `${savingsRate.toFixed(1)}%`;
      } else {
        document.getElementById("savingsRate").textContent = "0%";
      }
    }
  } catch (error) {
    console.error("Error calculating savings rate:", error);
  }
}

// Load savings chart
async function loadSavingsChart() {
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
        // Create savings progress chart
        const ctx = document.getElementById("savingsChart").getContext("2d");

        // Destroy existing chart if it exists
        if (window.savingsChartInstance) {
          window.savingsChartInstance.destroy();
        }

        window.savingsChartInstance = new Chart(ctx, {
          type: "bar",
          data: {
            labels: goals.map((goal) => {
              const targetDate = new Date(goal.target_date);
              return `$${
                goal.target_amount >= 1000
                  ? (goal.target_amount / 1000).toFixed(1) + "k"
                  : goal.target_amount
              } by ${targetDate.toLocaleDateString()}`;
            }),
            datasets: [
              {
                label: "Current Savings",
                data: goals.map((goal) => goal.current_amount),
                backgroundColor: "rgba(75, 192, 192, 0.6)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 1,
              },
              {
                label: "Target Amount",
                data: goals.map((goal) => goal.target_amount),
                backgroundColor: "rgba(54, 162, 235, 0.6)",
                borderColor: "rgba(54, 162, 235, 1)",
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
      }
    }
  } catch (error) {
    console.error("Error loading savings chart:", error);
  }
}

// Save savings goal
async function saveSavingsGoal() {
  try {
    const goalName = document.getElementById("goalName").value;
    const targetAmount = parseFloat(
      document.getElementById("targetAmount").value
    );
    const targetDate = document.getElementById("targetDate").value;
    const currentAmount =
      parseFloat(document.getElementById("currentAmount").value) || 0;

    if (!goalName || !targetAmount || !targetDate) {
      showToast("Please fill in all required fields", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/savings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ targetAmount, targetDate, currentAmount }),
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("addSavingsGoalModal")
      );
      modal.hide();

      // Reset form
      document.getElementById("addSavingsGoalForm").reset();

      // Reload savings data
      loadSavingsData();

      // Show success message
      showToast("Savings goal created successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to create savings goal", "danger");
    }
  } catch (error) {
    console.error("Error saving savings goal:", error);
    showToast("An error occurred while creating savings goal", "danger");
  }
}

// Update savings amount
async function updateSavingsAmount() {
  try {
    const goalId = document.getElementById("updateGoalId").value;
    const currentAmount = parseFloat(
      document.getElementById("updateCurrentAmount").value
    );

    if (!goalId || isNaN(currentAmount)) {
      showToast("Please enter a valid amount", "danger");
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

      // Reload savings data
      loadSavingsData();

      // Show success message
      showToast("Savings updated successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to update savings", "danger");
    }
  } catch (error) {
    console.error("Error updating savings amount:", error);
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
