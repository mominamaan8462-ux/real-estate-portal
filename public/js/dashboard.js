
// ================================
// LOGIN INFORMATION
// ================================

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

const logoutBtn = document.getElementById("logoutBtn");
const welcomeMessage = document.getElementById("welcomeMessage");
const recentPropertiesList = document.getElementById("recentPropertiesList");

// ================================
// CHECK LOGIN
// ================================

function checkDashboardLogin() {

    if (!token || !userData) {
        window.location.href = "login.html";
        return;
    }

    try {

        const user = JSON.parse(userData);

        if (
            !user ||
            !Number.isInteger(Number(user.id)) ||
            Number(user.id) <= 0 ||
            typeof user.name !== "string" ||
            !user.name.trim() ||
            !["admin", "owner"].includes(user.role)
        ) {
            throw new Error("Invalid user information.");
        }

        // Admin Redirect
        if (user.role === "admin") {
            window.location.href = "admin-dashboard.html";
            return;
        }

        // Owner Dashboard
        if (user.role === "owner") {

            if (welcomeMessage) {
                welcomeMessage.textContent =
                    "Welcome, Amaan Momin!";
            }

            loadRecentProperties();
        }

    } catch (error) {

        console.error("Dashboard Authentication Error:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";
    }
}

// ================================
// LOAD RECENT PROPERTIES
// ================================

async function loadRecentProperties() {

    if (!recentPropertiesList) return;

    try {

        const response = await fetch("/api/properties/my", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load properties.");
        }

        const properties = data.properties || [];

        if (!Array.isArray(properties) || properties.length === 0) {

            recentPropertiesList.innerHTML = `
                <div class="recent-empty">
                    <h3>No Properties Yet!</h3>
                    <p>Add your first property to see it here.</p>
                    <a href="add-property.html">Add New Property</a>
                </div>
            `;

            return;
        }

        // Latest 5 Properties
        const recentProperties = properties.slice(0, 5);

        recentPropertiesList.innerHTML = recentProperties.map(property => {

            const title = escapeHTML(property.title || "Untitled Property");
            const city = escapeHTML(property.city || "Not specified");
            const type = escapeHTML(property.type || "N/A");
            const status = escapeHTML(property.status || "pending");

            const price = Number(property.price || 0).toLocaleString("en-IN");

            const statusText =
                status.charAt(0).toUpperCase() + status.slice(1);

            return `
                <div class="recent-card">

                    <h3>${title}</h3>

                    <p><strong>City:</strong> ${city}</p>

                    <p><strong>Type:</strong> ${type}</p>

                    <p><strong>Price:</strong> ₹${price}</p>

                    <span class="recent-status">
                        ${statusText}
                    </span>

                    <p>
                        <a href="my-properties.html">
                            Manage Property →
                        </a>
                    </p>

                </div>
            `;

        }).join("");

    } catch (error) {

        console.error("Recent Properties Error:", error);

        recentPropertiesList.innerHTML = `
            <div class="recent-empty">
                Unable to load recent properties.
                Please refresh the page and try again.
            </div>
        `;
    }
}

// ================================
// ESCAPE HTML
// ================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// ================================
// LOGOUT
// ================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", function(event) {

        event.preventDefault();

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";

    });

}

// ================================
// START
// ================================

checkDashboardLogin();
