
const editPropertyForm = document.getElementById("editPropertyForm");
const message = document.getElementById("message");

const params = new URLSearchParams(window.location.search);
const propertyId = params.get("id");

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

let currentUser = null;
let propertyLoaded = false;

// Check Login and Role
try {
    currentUser = JSON.parse(userData);
} catch (error) {
    currentUser = null;
}

if (
    !token ||
    !currentUser ||
    !currentUser.id ||
    !["owner", "admin"].includes(currentUser.role)
) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
}

// Check Property ID
if (
    !propertyId ||
    !/^\d+$/.test(propertyId) ||
    Number(propertyId) <= 0
) {
    if (message) {
        message.textContent = "Invalid property ID.";
    }

    if (editPropertyForm) {
        editPropertyForm.style.display = "none";
    }
}

// Load Existing Property Details
async function loadPropertyDetails() {
    if (!editPropertyForm || !message) {
        console.error("Edit property form elements not found.");
        return;
    }

    message.textContent = "Loading property details...";

    try {
        const response = await fetch(
            `/api/properties/${propertyId}/edit`,
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.property) {
            throw new Error(
                data.message || "Unable to load property details."
            );
        }

        const property = data.property;

        document.getElementById("title").value =
            property.title || "";

        document.getElementById("description").value =
            property.description || "";

        document.getElementById("city").value =
            property.city || "";

        document.getElementById("address").value =
            property.address || "";

        document.getElementById("type").value =
            property.type || "";

        document.getElementById("price").value =
            property.price ?? "";

        document.getElementById("bedrooms").value =
            property.bedrooms ?? 0;

        document.getElementById("bathrooms").value =
            property.bathrooms ?? 0;

        document.getElementById("area").value =
            property.area ?? 0;

        propertyLoaded = true;
        message.textContent = "";

    } catch (error) {
        console.error("Load Property Error:", error);

        message.textContent =
            error.message || "Server connection failed.";

        editPropertyForm.style.display = "none";
    }
}

// Update Property
if (editPropertyForm && message) {
    editPropertyForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!propertyLoaded) {
            message.textContent =
                "Property details are not loaded yet.";
            return;
        }

        if (
            !propertyId ||
            !/^\d+$/.test(propertyId) ||
            !token
        ) {
            message.textContent = "Invalid request. Please login again.";
            return;
        }

        const propertyData = {
            title: document.getElementById("title").value.trim(),
            description: document.getElementById("description").value.trim(),
            city: document.getElementById("city").value.trim(),
            address: document.getElementById("address").value.trim(),
            type: document.getElementById("type").value,
            price: document.getElementById("price").value,
            bedrooms: document.getElementById("bedrooms").value,
            bathrooms: document.getElementById("bathrooms").value,
            area: document.getElementById("area").value
        };

        // Validate Property Details
        if (
            !propertyData.title ||
            !propertyData.description ||
            !propertyData.city ||
            !propertyData.address ||
            !["Buy", "Rent"].includes(propertyData.type) ||
            !Number.isFinite(Number(propertyData.price)) ||
            Number(propertyData.price) <= 0 ||
            !Number.isFinite(Number(propertyData.bedrooms)) ||
            Number(propertyData.bedrooms) < 0 ||
            !Number.isInteger(Number(propertyData.bedrooms)) ||
            !Number.isFinite(Number(propertyData.bathrooms)) ||
            Number(propertyData.bathrooms) < 0 ||
            !Number.isInteger(Number(propertyData.bathrooms)) ||
            !Number.isFinite(Number(propertyData.area)) ||
            Number(propertyData.area) < 0
        ) {
            message.textContent =
                "Please enter all valid property details.";
            return;
        }

        // Get Selected Images
        const imageInput = document.getElementById("images");
        const selectedImages = imageInput
            ? Array.from(imageInput.files)
            : [];

        // Validate Images
        if (selectedImages.length > 5) {
            message.textContent =
                "You can select maximum 5 new images.";
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        for (const image of selectedImages) {
            if (!allowedTypes.includes(image.type)) {
                message.textContent =
                    "Only JPG, PNG and WEBP images are allowed.";
                return;
            }

            if (image.size > 5 * 1024 * 1024) {
                message.textContent =
                    "Each image must be smaller than 5 MB.";
                return;
            }
        }

        const submitButton =
            editPropertyForm.querySelector('button[type="submit"]');

        if (submitButton) {
            submitButton.disabled = true;
        }

        message.textContent = "Updating property...";

        try {
            // FormData supports image uploads.
            const formData = new FormData();

            Object.entries(propertyData).forEach(([key, value]) => {
                formData.append(key, value);
            });

            selectedImages.forEach(image => {
                formData.append("images", image);
            });

            const response = await fetch(
                `/api/properties/${propertyId}`,
                {
                    method: "PUT",

                    headers: {
                        "Authorization": "Bearer " + token
                    },

                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update property."
                );
            }

            alert(
                data.message ||
                "Property updated successfully!"
            );

            window.location.href = "my-properties.html";

        } catch (error) {
            console.error("Update Property Error:", error);

            message.textContent =
                error.message || "Server connection failed.";

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}

// Start
if (
    propertyId &&
    /^\d+$/.test(propertyId) &&
    Number(propertyId) > 0 &&
    token &&
    currentUser &&
    ["owner", "admin"].includes(currentUser.role)
) {
    loadPropertyDetails();
}
