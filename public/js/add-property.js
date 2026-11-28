
const propertyForm = document.getElementById("propertyForm");
const message = document.getElementById("message");

// ================================
// CHECK FORM
// ================================

if (!propertyForm || !message) {
    console.error("Property form or message element not found.");
}

// ================================
// CHECK LOGIN AND ROLE
// ================================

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

// ================================
// SUBMIT PROPERTY
// ================================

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


        // ================================
        // VALIDATION
        // ================================

        if (
            !propertyData.title ||
            !propertyData.description ||
            !propertyData.city ||
            !propertyData.address ||
            !["Buy", "Rent"].includes(propertyData.type) ||
            !Number.isFinite(Number(propertyData.price)) ||
            Number(propertyData.price) <= 0
        ) {

            message.textContent =
                "Please enter all valid property details.";

            return;

        }


        const submitButton =
            propertyForm.querySelector('button[type="submit"]');

        if (submitButton) {
            submitButton.disabled = true;
        }

        message.textContent = "Submitting property...";


        // ================================
        // SEND DATA TO BACKEND
        // ================================

        try {

            const response = await fetch("/api/properties", {

                method: "POST",

                headers: {

                    "Content-Type": "application/json",

                    "Authorization": "Bearer " + token

                },

                body: JSON.stringify(propertyData)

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
