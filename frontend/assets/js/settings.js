// Settings functionality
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

  // Initialize settings page
  initSettingsPage();

  // Set up event listeners
  setupEventListeners();

  // Load user profile
  loadUserProfile();
});

// Initialize settings page
function initSettingsPage() {
  // Set up form validation
  const forms = document.querySelectorAll(".needs-validation");
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      "submit",
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add("was-validated");
      },
      false
    );
  });
}

// Set up event listeners
function setupEventListeners() {
  // Profile form
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", updateProfile);
  }

  // Password form
  const passwordForm = document.getElementById("passwordForm");
  if (passwordForm) {
    passwordForm.addEventListener("submit", changePassword);
  }

  // Notifications form
  const notificationsForm = document.getElementById("notificationsForm");
  if (notificationsForm) {
    notificationsForm.addEventListener("submit", updateNotificationPreferences);
  }

  // Export data button
  const exportDataBtn = document.getElementById("exportDataBtn");
  if (exportDataBtn) {
    exportDataBtn.addEventListener("click", exportData);
  }

  // Delete account button
  const deleteAccountBtn = document.getElementById("deleteAccountBtn");
  if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener("click", () => {
      const modal = new bootstrap.Modal(
        document.getElementById("deleteAccountModal")
      );
      modal.show();
    });
  }

  // Confirm delete button
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", deleteAccount);
  }
}

// Load user profile
async function loadUserProfile() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const user = data.user;

      // Populate profile form
      document.getElementById("fullName").value = user.full_name;
      document.getElementById("email").value = user.email;
      document.getElementById("memberSince").value = new Date(
        user.created_at
      ).toLocaleDateString();
    }
  } catch (error) {
    console.error("Error loading user profile:", error);
    showToast("Error loading user profile", "danger");
  }
}

// Update profile
async function updateProfile(event) {
  event.preventDefault();

  try {
    const fullName = document.getElementById("fullName").value;
    const email = document.getElementById("email").value;

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ fullName, email }),
    });

    if (response.ok) {
      // Update user in localStorage
      const user = auth.getCurrentUser();
      user.fullName = fullName;
      user.email = email;
      localStorage.setItem("user", JSON.stringify(user));

      // Update user name in navigation
      document.getElementById("userName").textContent = fullName;

      showToast("Profile updated successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to update profile", "danger");
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    showToast("An error occurred while updating profile", "danger");
  }
}

// Change password
async function changePassword(event) {
  event.preventDefault();

  try {
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (response.ok) {
      // Reset form
      document.getElementById("passwordForm").reset();

      showToast("Password changed successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to change password", "danger");
    }
  } catch (error) {
    console.error("Error changing password:", error);
    showToast("An error occurred while changing password", "danger");
  }
}

// Update notification preferences
async function updateNotificationPreferences(event) {
  event.preventDefault();

  try {
    const budgetAlerts = document.getElementById("budgetAlerts").checked;
    const savingsReminders =
      document.getElementById("savingsReminders").checked;
    const monthlyReports = document.getElementById("monthlyReports").checked;
    const tipsSuggestions = document.getElementById("tipsSuggestions").checked;

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/user/notifications`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        budgetAlerts,
        savingsReminders,
        monthlyReports,
        tipsSuggestions,
      }),
    });

    if (response.ok) {
      showToast("Notification preferences updated successfully", "success");
    } else {
      const data = await response.json();
      showToast(
        data.message || "Failed to update notification preferences",
        "danger"
      );
    }
  } catch (error) {
    console.error("Error updating notification preferences:", error);
    showToast(
      "An error occurred while updating notification preferences",
      "danger"
    );
  }
}

// Export data
async function exportData() {
  try {
    const token = localStorage.getItem("token");

    // Get income data
    const incomeResponse = await fetch(`${API_BASE_URL}/income`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Get expense data
    const expenseResponse = await fetch(`${API_BASE_URL}/expenses`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Get savings goals
    const savingsResponse = await fetch(`${API_BASE_URL}/savings`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (incomeResponse.ok && expenseResponse.ok && savingsResponse.ok) {
      const incomeData = await incomeResponse.json();
      const expenseData = await expenseResponse.json();
      const savingsData = await savingsResponse.json();

      // Create CSV content
      let csvContent = "data:text/csv;charset=utf-8,";

      // Add income data
      csvContent += "Income\n";
      csvContent += "Date,Source,Amount\n";
      incomeData.income.forEach((item) => {
        csvContent += `${item.date},${item.source},${item.amount}\n`;
      });
      csvContent += "\n";

      // Add expense data
      csvContent += "Expenses\n";
      csvContent += "Date,Category,Description,Amount\n";
      expenseData.expenses.forEach((item) => {
        csvContent += `${item.date},${item.category},"${
          item.description || ""
        }",${item.amount}\n`;
      });
      csvContent += "\n";

      // Add savings goals
      csvContent += "Savings Goals\n";
      csvContent += "Target Amount,Target Date,Current Amount\n";
      savingsData.goals.forEach((item) => {
        csvContent += `${item.target_amount},${item.target_date},${item.current_amount}\n`;
      });

      // Create download link
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `solvo_data_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);

      // Trigger download
      link.click();

      // Clean up
      document.body.removeChild(link);

      showToast("Data exported successfully", "success");
    } else {
      showToast("Failed to export data", "danger");
    }
  } catch (error) {
    console.error("Error exporting data:", error);
    showToast("An error occurred while exporting data", "danger");
  }
}

// Delete account
async function deleteAccount() {
  try {
    const email = document.getElementById("confirmDeleteEmail").value;
    const currentUser = auth.getCurrentUser();

    // Validate email matches current user
    if (email !== currentUser.email) {
      showToast("Email does not match your account email", "danger");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/auth/account`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("deleteAccountModal")
      );
      modal.hide();

      // Logout and redirect
      auth.logout();

      showToast("Account deleted successfully", "success");
    } else {
      const data = await response.json();
      showToast(data.message || "Failed to delete account", "danger");
    }
  } catch (error) {
    console.error("Error deleting account:", error);
    showToast("An error occurred while deleting account", "danger");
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
