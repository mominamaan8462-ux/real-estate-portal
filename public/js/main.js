
// ================================
// SEARCH PROPERTIES
// ================================

const searchBtn = document.getElementById("searchBtn");

if (searchBtn) {
    searchBtn.addEventListener("click", function () {

        const cityInput = document.getElementById("citySearch");
        const typeInput = document.getElementById("propertyType");

        const city = cityInput ? cityInput.value.trim() : "";
        const propertyType = typeInput ? typeInput.value : "";

        const params = new URLSearchParams();

        if (city) {
            params.set("city", city);
        }

        if (propertyType) {
            params.set("type", propertyType);
        }

        window.location.href =
            "properties.html?" + params.toString();

    });
}


// ================================
// LOAD LATEST APPROVED PROPERTIES
// ================================

async function loadLatestProperties() {

    const propertyList = document.getElementById("propertyList");

    if (!propertyList) {
        return;
    }

    propertyList.textContent = "Loading properties...";

    try {

        const response = await fetch("/api/properties");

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
            propertyList.innerHTML =
                "<p>No approved properties available yet.</p>";

            return;
        }

        // Show maximum 6 latest properties
        const latestProperties = data.properties.slice(0, 6);

        propertyList.innerHTML = latestProperties.map(property => {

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

                    <a
                        class="btn"
                        href="property-details.html?id=${propertyId}"
                    >
                        View Details
                    </a>

                </div>
            `;

        }).join("");

    } catch (error) {

        console.error("Homepage Properties Error:", error);

        propertyList.textContent =
            "Unable to load properties. Please try again later.";

    }
}


// ================================
// HTML SECURITY FUNCTION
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
// START HOMEPAGE
// ================================

loadLatestProperties();
