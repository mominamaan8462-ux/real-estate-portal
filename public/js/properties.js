
// ================================
// ELEMENTS
// ================================

const propertyList = document.getElementById("propertyList");
const searchBtn = document.getElementById("searchBtn");

const citySearch = document.getElementById("citySearch");
const propertyType = document.getElementById("propertyType");


// ================================
// LOAD PROPERTIES
// ================================

async function loadProperties() {

    if (!propertyList) {
        return;
    }

    propertyList.textContent = "Loading properties...";

    try {

        const params = new URLSearchParams(
            window.location.search
        );

        const city = params.get("city") || "";
        const type = params.get("type") || "";

        if (citySearch) {
            citySearch.value = city;
        }

        if (propertyType) {
            propertyType.value = type;
        }

        const query = new URLSearchParams();

        if (city) {
            query.set("city", city);
        }

        if (type) {
            query.set("type", type);
        }

        const response = await fetch(
            "/api/properties?" + query.toString()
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
            propertyList.innerHTML =
                "<p>No properties found. Try another search.</p>";

            return;
        }

        propertyList.innerHTML = data.properties.map(property => {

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

        console.error("Properties Loading Error:", error);

        propertyList.textContent =
            "Unable to load properties. Please try again later.";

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
// SEARCH BUTTON
// ================================

if (searchBtn) {

    searchBtn.addEventListener("click", function () {

        const city = citySearch
            ? citySearch.value.trim()
            : "";

        const type = propertyType
            ? propertyType.value
            : "";

        const params = new URLSearchParams();

        if (city) {
            params.set("city", city);
        }

        if (type) {
            params.set("type", type);
        }

        window.location.href =
            "properties.html?" + params.toString();

    });

}


// ================================
// LOAD WHEN PAGE OPENS
// ================================

loadProperties();
