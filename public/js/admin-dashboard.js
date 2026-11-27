
// ================================
// ADMIN DASHBOARD ELEMENTS
// ================================

const adminPropertyList = document.getElementById("adminPropertyList");

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

const logoutBtn = document.getElementById("logoutBtn");


// ================================
// CHECK ADMIN LOGIN
// ================================

let isAdmin = false;

if (!token || !userData) {

    window.location.href = "login.html";

} else {

    try {

        const user = JSON.parse(userData);

        if (
            !user ||
            !user.id ||
            user.role !== "admin"
        ) {

            alert("Access denied. Admin only.");

            window.location.href = "dashboard.html";

        } else {

            isAdmin = true;

            loadAdminProperties();

        }

    } catch (error) {

        console.error("Admin Authentication Error:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";

    }

}


// ================================
// LOAD ALL PROPERTIES
// ================================

async function loadAdminProperties() {

    if (!adminPropertyList || !isAdmin) {
        return;
    }

    adminPropertyList.textContent = "Loading properties...";

    try {

        const response = await fetch(
            "/api/properties/admin/all",
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to load properties."
            );

        }

        if (
            !Array.isArray(data.properties) ||
            data.properties.length === 0
        ) {

            adminPropertyList.innerHTML =
                "<p>No property submissions found.</p>";

            return;

        }


        adminPropertyList.innerHTML = data.properties.map(property => {

            const propertyId = Number(property.id);

            const price = Number(property.price);

            return `

                <div class="property-card">

                    <h3>${escapeHTML(property.title)}</h3>

                    <p>
                        <strong>City:</strong>
                        ${escapeHTML(property.city)}
                    </p>

                    <p>
                        <strong>Type:</strong>
                        ${escapeHTML(property.type)}
                    </p>

                    <p>
                        <strong>Price:</strong>
                        ₹${Number.isFinite(price)
                            ? price.toLocaleString("en-IN")
                            : "Not available"}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${escapeHTML(property.status)}
                    </p>

                    ${
                        property.status === "pending"
                        ? `

                            <div class="property-actions">

                                <button
                                    class="btn"
                                    onclick="updateStatus(${propertyId}, 'approved')"
                                >
                                    Approve
                                </button>

                                <button
                                    class="delete-btn"
                                    onclick="updateStatus(${propertyId}, 'rejected')"
                                >
                                    Reject
                                </button>

                            </div>

                        `
                        : ""
                    }

                </div>

            `;

        }).join("");


    } catch (error) {

        console.error("Admin Properties Error:", error);

        adminPropertyList.textContent =
            error.message || "Server connection failed.";

    }

}


// ================================
// APPROVE OR REJECT PROPERTY
// ================================

async function updateStatus(propertyId, status) {

    if (!isAdmin) {
        return;
    }

    if (
        !Number.isInteger(propertyId) ||
        propertyId <= 0 ||
        !["approved", "rejected"].includes(status)
    ) {
        alert("Invalid property information.");
        return;
    }

    const action =
        status === "approved" ? "approve" : "reject";

    const confirmed = confirm(
        `Are you sure you want to ${action} this property?`
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `/api/properties/${propertyId}/status`,
            {

                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },

                body: JSON.stringify({ status })

            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to update property status."
            );

        }

        alert(`Property ${action}d successfully!`);

        await loadAdminProperties();


    } catch (error) {

        console.error("Property Status Error:", error);

        alert(
            error.message || "Server connection failed."
        );

    }

}


// ================================
// HTML SECURITY
// ================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);

}


// ================================
// LOGOUT
// ================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", function (event) {

        event.preventDefault();

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";

    });

}
