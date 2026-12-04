
const API = "/api/capsules";

let capsules = [];
let currentView = "home";

const homeView = document.getElementById("home-view");
const listView = document.getElementById("list-view");

const modal = document.getElementById("create-modal");
const form = document.getElementById("capsule-form");

const recentGrid = document.getElementById("recent-grid");
const allGrid = document.getElementById("all-grid");

const toast = document.getElementById("toast");

// Escape text before inserting it into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Show notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// API: Get capsules from C++ server
async function loadCapsules() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Could not load capsules");
        }

        capsules = await response.json();

        displayCapsules();

    } catch (error) {
        console.error(error);
        showToast("Could not connect to the server!");
    }
}

// Create capsule card
function createCard(capsule) {
    const unlocked = capsule.unlocked;

    const typeIcons = {
        Text: "✉",
        Goal: "✧",
        Memory: "♡"
    };

    return `
        <article class="capsule-card">
            <div class="card-top">
                <span class="card-type">
                    ${typeIcons[capsule.type] || "✦"}
                    ${escapeHTML(capsule.type)}
                </span>

                <span class="card-status ${unlocked ? "unlocked" : "locked"}">
                    ${unlocked ? "♡ Ready to open" : "◷ Still sealed"}
                </span>
            </div>

            <h3>${escapeHTML(capsule.title)}</h3>

            <p class="card-message">
                ${escapeHTML(capsule.message)}
            </p>

            <div class="card-date">
                Created: ${escapeHTML(capsule.creationDate)}
            </div>

            <div class="card-date">
                Unlock date: ${escapeHTML(capsule.unlockDate)}
            </div>

            <div class="card-actions">
                ${
                    unlocked
                    ? `<button class="primary small"
                        data-action="open"
                        data-id="${capsule.id}">
                        Open capsule ♡
                       </button>`
                    : `<span class="sealed-label">Keep it safe ✦</span>`
                }

                <button class="delete-button"
                    data-action="delete"
                    data-id="${capsule.id}">
                    Delete
                </button>
            </div>
        </article>
    `;
}

// Display capsules
function displayCapsules() {

    const total = capsules.length;

    const unlocked = capsules.filter(c => c.unlocked);
    const locked = capsules.filter(c => !c.unlocked);

    document.getElementById("total-count").textContent = total;
    document.getElementById("locked-count").textContent = locked.length;
    document.getElementById("open-count").textContent = unlocked.length;

    // Recent capsules
    recentGrid.innerHTML = capsules.length
        ? [...capsules].reverse().slice(0, 3).map(createCard).join("")
        : `<p class="empty-state">
             No capsules yet. Create your first little memory!
           </p>`;

    // Filter according to current page
    let visibleCapsules = capsules;

    if (currentView === "locked") {
        visibleCapsules = locked;
    }

    if (currentView === "unlocked") {
        visibleCapsules = unlocked;
    }

    if (currentView !== "home") {
        allGrid.innerHTML = visibleCapsules.length
            ? [...visibleCapsules].reverse().map(createCard).join("")
            : `<p class="empty-state">Nothing here just yet ♡</p>`;
    }
}

// Navigate between pages
function changeView(view) {

    currentView = view;

    homeView.classList.toggle("hidden", view !== "home");
    listView.classList.toggle("hidden", view === "home");

    document.querySelectorAll(".nav").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === view
        );
    });

    const titles = {
        home: ["YOUR PERSONAL MEMORY VAULT", "Good things take time."],
        all: ["YOUR COLLECTION", "My capsules."],
        locked: ["WAITING FOR THE RIGHT MOMENT", "Still sealed."],
        unlocked: ["THE MOMENT HAS ARRIVED", "Ready to open."]
    };

    document.getElementById("eyebrow").textContent =
        titles[view][0];

    document.getElementById("page-title").textContent =
        titles[view][1];

    const descriptions = {
        all: "Everything you've saved, in one place.",
        locked: "These little memories are waiting for their day.",
        unlocked: "Your capsules are ready to be opened."
    };

    document.getElementById("list-description").textContent =
        descriptions[view] || "";

    displayCapsules();
}

// Open creation modal
function openModal() {
    modal.classList.remove("hidden");
}

// Close creation modal
function closeModal() {
    modal.classList.add("hidden");
}

// Open capsule message
function openCapsule(id) {

    const capsule = capsules.find(c => c.id === id);

    if (!capsule) return;

    if (!capsule.unlocked) {
        showToast("This capsule is still sealed!");
        return;
    }

    alert(
        "♡ " + capsule.title +
        "\n\n" + capsule.message +
        "\n\nCreated: " + capsule.creationDate
    );
}

// Delete capsule through C++ API
async function deleteCapsule(id) {

    if (!confirm("Are you sure you want to delete this capsule?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API}/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        showToast("Capsule deleted successfully!");

        await loadCapsules();

    } catch (error) {
        console.error(error);
        showToast("Could not delete capsule!");
    }
}

// Create capsule through C++ API
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const type = document.querySelector(
        'input[name="type"]:checked'
    ).value;

    const title = document.getElementById("title").value.trim();

    const message = document.getElementById("message").value.trim();

    const unlockDate = document.getElementById("unlock").value;

    if (!title || !message || !unlockDate) {
        showToast("Please complete all fields!");
        return;
    }

    try {

        const response = await fetch(API, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                type: type,
                title: title,
                message: message,
                unlockDate: unlockDate
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Creation failed");
        }

        showToast("Your capsule has been sealed! ♡");

        form.reset();

        // Restore default capsule type
        document.querySelector(
            'input[name="type"][value="Text"]'
        ).checked = true;

        updateTypeSelection();

        closeModal();

        await loadCapsules();

        changeView("all");

    } catch (error) {
        console.error(error);
        showToast(error.message || "Could not create capsule!");
    }
});

// Update selected capsule type appearance
function updateTypeSelection() {

    document.querySelectorAll(".type-option").forEach(option => {

        const radio = option.querySelector('input[type="radio"]');

        option.classList.toggle(
            "selected",
            radio.checked
        );

    });
}

// Type selection
document.querySelectorAll(
    'input[name="type"]'
).forEach(radio => {

    radio.addEventListener("change", updateTypeSelection);

});

// Navigation buttons
document.querySelectorAll("[data-view]").forEach(button => {

    button.addEventListener("click", () => {
        changeView(button.dataset.view);
    });

});

// Create buttons
document.getElementById("new-top").addEventListener("click", openModal);

document.getElementById("hero-create").addEventListener("click", openModal);

document.getElementById("new-list").addEventListener("click", openModal);

// Close modal buttons
document.getElementById("close-modal").addEventListener("click", closeModal);

document.getElementById("cancel").addEventListener("click", closeModal);

// Click outside modal to close
modal.addEventListener("click", event => {

    if (event.target === modal) {
        closeModal();
    }

});

// Capsule actions
document.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "open") {
        openCapsule(id);
    }

    if (button.dataset.action === "delete") {
        deleteCapsule(id);
    }

});

// Set today's date as the earliest selectable date
const unlockInput = document.getElementById("unlock");

const today = new Date();

const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

unlockInput.min = localToday;

// Initial setup
updateTypeSelection();
loadCapsules();
