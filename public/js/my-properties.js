
const myPropertyList = document.getElementById("myPropertyList");

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");


// ================================
// CHECK LOGIN AND OWNER ROLE
// ================================

let currentUser = null;

try {
    currentUser = JSON.parse(userData);
} catch (error) {
    currentUser = null;
}

if (!token || !currentUser || !currentUser.id) {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";

} else if (currentUser.role === "admin") {

    window.location.href = "admin-dashboard.html";

} else if (currentUser.role !== "owner") {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";

} else {

    loadMyProperties();

}


// ================================
// LOAD OWNER PROPERTIES
// ================================

async function loadMyProperties() {

    if (!myPropertyList) {
        console.error("My Property List element not found.");
        return;
    }

    myPropertyList.textContent = "Loading your properties...";

    try {

        const response = await fetch("/api/properties/my", {

            method: "GET",

            headers: {
                "Authorization": "Bearer " + token
            }

        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to load your properties."
            );

        }


        if (
            !Array.isArray(data.properties) ||
            data.properties.length === 0
        ) {

            myPropertyList.innerHTML =
                "<p>You have not added any properties yet.</p>";

            return;

        }


        myPropertyList.innerHTML = data.properties.map(property => {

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
                        ${escapeHTML(property.status || "Pending")}
                    </p>

                    <div class="property-actions">

                        <button
                            class="edit-btn"
                            onclick="editProperty(${propertyId})">
                            Edit
                        </button>

                        <button
                            class="delete-btn"
                            onclick="deleteProperty(${propertyId})">
                            Delete
                        </button>

                    </div>

                </div>

            `;

        }).join("");


    } catch (error) {

        console.error("My Properties Error:", error);

        myPropertyList.textContent =
            error.message || "Server connection failed. Please try again.";

    }

}


// ================================
// EDIT PROPERTY
// ================================

function editProperty(id) {

    if (!Number.isInteger(id) || id <= 0) {

        alert("Invalid property ID.");

        return;

    }

    window.location.href =
        `edit-property.html?id=${id}`;

}


// ================================
// DELETE PROPERTY
// ================================

async function deleteProperty(id) {

    if (!Number.isInteger(id) || id <= 0) {

        alert("Invalid property ID.");

        return;

    }


    const confirmDelete = confirm(
        "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(
            `/api/properties/${id}`,
            {

                method: "DELETE",

                headers: {
                    "Authorization": "Bearer " + token
                }

            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to delete property."
            );

        }


        alert("Property deleted successfully!");

        await loadMyProperties();


    } catch (error) {

        console.error("Delete Property Error:", error);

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
