
// ================================
// REGISTRATION ELEMENTS
// ================================

const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");


// ================================
// REGISTRATION FORM SUBMIT
// ================================

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim();

        const phone = document.getElementById("phone").value.trim();

        const password = document.getElementById("password").value;

        const role = document.getElementById("role").value;


        // ================================
        // BASIC VALIDATION
        // ================================

        if (!name || !email || !phone || !password || !role) {

            message.textContent =
                "Please fill in all required fields.";

            return;
        }


        // Name Validation
        if (name.length < 2 || name.length > 100) {

            message.textContent =
                "Name must be between 2 and 100 characters.";

            return;
        }


        // Email Validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            message.textContent =
                "Please enter a valid email address.";

            return;
        }


        // Phone Validation
        if (phone.length < 7 || phone.length > 20) {

            message.textContent =
                "Please enter a valid phone number.";

            return;
        }


        // Password Validation
        if (password.length < 8) {

            message.textContent =
                "Password must be at least 8 characters.";

            return;
        }


        // Only Owner Registration Allowed
        if (role !== "owner") {

            message.textContent =
                "Only property owners can register here.";

            return;
        }


        // ================================
        // SUBMIT BUTTON
        // ================================

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent = "Registering...";

        }

        message.textContent = "Please wait...";


        // ================================
        // SEND REGISTRATION REQUEST
        // ================================

        try {

            const response = await fetch("/api/auth/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name,
                    email,
                    phone,
                    password,
                    role: "owner"

                })

            });


            const data = await response.json();


            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || "Registration failed."
                );

            }


            // Registration Successful
            message.textContent =
                "Registration successful! Redirecting to login...";

            registerForm.reset();


            // Redirect To Login Page
            setTimeout(function () {

                window.location.href = "login.html";

            }, 1500);


        } catch (error) {

            console.error("Registration Error:", error);

            message.textContent =
                error.message ||
                "Server connection failed. Please try again.";


        } finally {

            if (submitButton) {

                submitButton.disabled = false;

                submitButton.textContent = "Register";

            }

        }

    });

}
