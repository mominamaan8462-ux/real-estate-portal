
// ================================
// LOGIN ELEMENTS
// ================================

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

// ================================
// LOGIN FORM SUBMIT
// ================================

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        if (!email || !password) {
            message.textContent = "Please enter email and password.";
            return;
        }

        if (message) {
            message.textContent = "Please wait...";
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Logging in...";
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Invalid email or password."
                );
            }

            if (
                !data.token ||
                !data.user ||
                !data.user.role ||
                !data.user.id
            ) {
                throw new Error(
                    "Invalid login response. Please try again."
                );
            }

            // Allow all three account roles
            const allowedRoles = ["admin", "owner", "renter"];

            if (!allowedRoles.includes(data.user.role)) {
                throw new Error("Invalid account role.");
            }

            // Save login information
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            if (message) {
                message.textContent = "Login successful!";
            }

            // Redirect according to role
            if (data.user.role === "admin") {
                window.location.href = "admin-dashboard.html";
            } else if (data.user.role === "owner") {
                window.location.href = "dashboard.html";
            } else if (data.user.role === "renter") {
                window.location.href = "index.html";
            }

        } catch (error) {
            console.error("Login Error:", error);

            if (message) {
                message.textContent =
                    error.message ||
                    "Server connection failed. Please try again.";
            }

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Login";
            }
        }
    });
}
