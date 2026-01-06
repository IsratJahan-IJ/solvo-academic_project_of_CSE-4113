// Authentication functionality
document.addEventListener("DOMContentLoaded", function () {
  // Login form
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  // Signup form
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", handleSignup);
  }

  // Forgot password link
  const forgotPasswordLink = document.getElementById("forgotPassword");
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", handleForgotPassword);
  }
});

// Handle login
async function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const alertMessage = document.getElementById("alertMessage");

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // Store token in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect to dashboard
      window.location.href = "../dashboard/index.html";
    } else {
      // Show error message
      alertMessage.textContent = data.message || "Login failed";
      alertMessage.classList.remove("d-none");
    }
  } catch (error) {
    console.error("Login error:", error);
    alertMessage.textContent =
      "An error occurred during login. Please try again.";
    alertMessage.classList.remove("d-none");
  }
}

// Handle signup
async function handleSignup(event) {
  event.preventDefault();

  const fullName = document.getElementById("fullName").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const alertMessage = document.getElementById("alertMessage");

  // Validate passwords match
  if (password !== confirmPassword) {
    alertMessage.textContent = "Passwords do not match";
    alertMessage.classList.remove("d-none");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fullName, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // Store token in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect to dashboard
      window.location.href = "../dashboard/index.html";
    } else {
      // Show error message
      alertMessage.textContent = data.message || "Registration failed";
      alertMessage.classList.remove("d-none");
    }
  } catch (error) {
    console.error("Signup error:", error);
    alertMessage.textContent =
      "An error occurred during registration. Please try again.";
    alertMessage.classList.remove("d-none");
  }
}

// Handle forgot password
function handleForgotPassword(event) {
  event.preventDefault();
  // In a real application, this would trigger a password reset flow
  alert("Password reset functionality would be implemented here");
}

// Logout function
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "../auth/login.html";
}

// Check if user is logged in
function isLoggedIn() {
  return localStorage.getItem("token") !== null;
}

// Get current user
function getCurrentUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

// Redirect to login if not authenticated
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = "../auth/login.html";
  }
}

// Export functions for use in other scripts
window.auth = {
  logout,
  isLoggedIn,
  getCurrentUser,
  requireAuth,
};
