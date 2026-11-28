
const propertyDetails = document.getElementById("propertyDetails");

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
// LOAD PROPERTY DETAILS
// ================================

async function loadPropertyDetails() {

    if (!propertyDetails) {
        console.error("Property details element not found.");
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const propertyId = params.get("id");

    if (
        !propertyId ||
        !/^\d+$/.test(propertyId) ||
        Number(propertyId) <= 0
    ) {
        propertyDetails.textContent = "Invalid property ID.";
        return;
    }

    propertyDetails.textContent = "Loading property details...";

    try {

        const response = await fetch(
            `/api/properties/${propertyId}`
        );

        const data = await response.json();

        if (
            !response.ok ||
            !data.success ||
            !data.property
        ) {
            propertyDetails.textContent =
                data.message || "Property not found.";
            return;
        }

        const property = data.property;

        const price = Number(property.price);

        const formattedPrice = Number.isFinite(price)
            ? "₹" + price.toLocaleString("en-IN")
            : "Price not available";

        // ================================
        // DISPLAY PROPERTY DETAILS
        // ================================

        propertyDetails.innerHTML = `

            <div class="property-detail-card">

                <h2>${escapeHTML(property.title)}</h2>

                <h3 class="property-detail-price">
                    ${formattedPrice}
                </h3>

                <p>
                    <strong>City:</strong>
                    ${escapeHTML(property.city)}
                </p>

                <p>
                    <strong>Full Address:</strong>
                    ${escapeHTML(property.address)}
                </p>

                <p>
                    <strong>Listing Type:</strong>
                    ${escapeHTML(property.type)}
                </p>

                <p>
                    <strong>Description:</strong>
                    ${escapeHTML(property.description)}
                </p>

                <p>
                    <strong>Bedrooms:</strong>
                    ${escapeHTML(property.bedrooms ?? 0)}
                </p>

                <p>
                    <strong>Bathrooms:</strong>
                    ${escapeHTML(property.bathrooms ?? 0)}
                </p>

                <p>
                    <strong>Area:</strong>
                    ${escapeHTML(property.area ?? 0)} sq. ft.
                </p>

                <a href="properties.html" class="btn">
                    Back to Properties
                </a>

            </div>

        `;

    } catch (error) {

        console.error("Property Details Error:", error);

        propertyDetails.textContent =
            "Unable to load property details. Please try again.";

    }
}

// ================================
// START
// ================================

loadPropertyDetails();
