
const propertyForm = document.getElementById("propertyForm");
const message = document.getElementById("message");

// Check Form
if (!propertyForm || !message) {
    console.error("Property form or message element not found.");
}

// Check Login and Role
const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

let currentUser = null;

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

    alert("Please login with an Owner or Admin account.");
    window.location.href = "login.html";
}

// Submit Property
if (
    propertyForm &&
    message &&
    token &&
    currentUser &&
    ["owner", "admin"].includes(currentUser.role)
) {

    propertyForm.addEventListener("submit", async function (event) {

        event.preventDefault();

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
            message.textContent = "You can select maximum 5 images.";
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
            propertyForm.querySelector('button[type="submit"]');

        if (submitButton) {
            submitButton.disabled = true;
        }

        message.textContent = "Submitting property and uploading images...";

        try {
            // Send FormData instead of JSON
            const formData = new FormData();

            Object.entries(propertyData).forEach(([key, value]) => {
                formData.append(key, value);
            });

            selectedImages.forEach(image => {
                formData.append("images", image);
            });

            const response = await fetch("/api/properties", {
                method: "POST",

                headers: {
                    "Authorization": "Bearer " + token
                },

                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                message.textContent =
                    data.message || "Unable to add property.";
                return;
            }

            message.textContent =
                "Property submitted successfully! Waiting for admin approval.";

            propertyForm.reset();

            setTimeout(function () {
                window.location.href = "my-properties.html";
            }, 1500);

        } catch (error) {
            console.error("Add Property Error:", error);

            message.textContent =
                "Server connection failed. Please try again.";

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}
