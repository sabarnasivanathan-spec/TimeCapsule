document.addEventListener("DOMContentLoaded", () => {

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

    // Escape HTML to safely display capsule content
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // Toast notification
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    // Load capsules from C++ backend
    async function loadCapsules() {
        try {
            const response = await fetch(API);

            if (!response.ok) {
                throw new Error("Could not load capsules");
            }

            capsules = await response.json();

            displayCapsules();

        } catch (error) {
            console.error("Loading error:", error);
            showToast("Could not connect to the server!");
        }
    }

    // Create a capsule card
    function createCard(capsule) {

        const unlocked = capsule.unlocked;

        return `
            <div class="capsule-card">

                <div class="card-top">
                    <span class="type-chip ${escapeHTML(capsule.type)}">
                        ${escapeHTML(capsule.type)}
                    </span>

                    <span class="status">
                        ${unlocked ? "♡ Ready to open" : "◷ Still sealed"}
                    </span>
                </div>

                <h4>${escapeHTML(capsule.title)}</h4>

                <p>${escapeHTML(capsule.message)}</p>

                <div class="card-foot">

                    <span>Unlock: ${escapeHTML(capsule.unlockDate)}</span>

                    <span>
                        <button
                            data-action="open"
                            data-id="${escapeHTML(capsule.id)}">
                            Open
                        </button>

                        <button
                            data-action="delete"
                            data-id="${escapeHTML(capsule.id)}">
                            Delete
                        </button>
                    </span>

                </div>

            </div>
        `;
    }

    // Display capsules and update statistics
    function displayCapsules() {

        const total = capsules.length;

        const unlocked = capsules.filter(c => c.unlocked);
        const locked = capsules.filter(c => !c.unlocked);

        document.getElementById("total-count").textContent = total;
        document.getElementById("locked-count").textContent = locked.length;
        document.getElementById("open-count").textContent = unlocked.length;

        const recent = [...capsules].reverse().slice(0, 3);

        recentGrid.innerHTML = recent.length
            ? recent.map(createCard).join("")
            : `<div class="empty">
                    <b>Nothing here just yet ♡</b>
                    Create your first time capsule!
               </div>`;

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
                : `<div class="empty">
                        <b>No capsules found ♡</b>
                        Your collection is waiting for memories.
                   </div>`;
        }
    }

    // Change page view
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

        const descriptions = {
            all: "Everything you've saved, in one place.",
            locked: "These memories are waiting for their moment.",
            unlocked: "The moment has finally arrived."
        };

        document.getElementById("eyebrow").textContent =
            titles[view][0];

        document.getElementById("page-title").textContent =
            titles[view][1];

        document.getElementById("list-description").textContent =
            descriptions[view] || "";

        displayCapsules();
    }

    // Open and close modal
    function openModal() {
        modal.classList.remove("hidden");
    }

    function closeModal() {
        modal.classList.add("hidden");
    }

    // Open capsule
    function openCapsule(id) {

        const capsule = capsules.find(
            c => String(c.id) === String(id)
        );

        if (!capsule) return;

        if (!capsule.unlocked) {
            showToast("This capsule is still sealed! ♡");
            return;
        }

        alert(
            "♡ " + capsule.title +
            "\n\n" + capsule.message
        );
    }

    // Delete capsule
    async function deleteCapsule(id) {

        if (!confirm("Are you sure you want to delete this capsule?")) {
            return;
        }

        try {

            const response = await fetch(
                `${API}/${encodeURIComponent(id)}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error("Delete failed");
            }

            showToast("Capsule deleted successfully!");

            await loadCapsules();

        } catch (error) {
            console.error("Delete error:", error);
            showToast("Could not delete capsule!");
        }
    }

    // Create capsule
    form.addEventListener("submit", async function(event) {

        event.preventDefault();

        const selectedType = document.querySelector(
            'input[name="type"]:checked'
        );

        if (!selectedType) {
            showToast("Please choose a capsule type!");
            return;
        }

        const type = selectedType.value;

        const title = document.getElementById("title").value.trim();

        const message = document.getElementById("message").value.trim();

        const unlockDate = document.getElementById("unlock").value;

        if (!title || !message || !unlockDate) {
            showToast("Please fill in all the fields!");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;
        submitButton.textContent = "Sealing...";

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

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Could not save capsule");
            }

            form.reset();

            updateTypeSelection();
            closeModal();

            showToast("Your capsule has been sealed! ♡");

            await loadCapsules();

        } catch (error) {

            console.error("Create error:", error);
            showToast("Could not save capsule!");

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Seal my capsule ♡";
        }
    });

    // Update selected capsule type
    function updateTypeSelection() {

        document.querySelectorAll(".type-option").forEach(option => {

            const radio = option.querySelector("input");

            option.classList.toggle(
                "selected",
                radio.checked
            );
        });
    }

    // Navigation buttons
    document.querySelectorAll("[data-view]").forEach(button => {

        button.addEventListener("click", () => {
            changeView(button.dataset.view);
        });

    });

    // Create buttons
    document.getElementById("new-top")
        .addEventListener("click", openModal);

    document.getElementById("hero-create")
        .addEventListener("click", openModal);

    document.getElementById("new-list")
        .addEventListener("click", openModal);

    // Close buttons
    document.getElementById("close-modal")
        .addEventListener("click", closeModal);

    document.getElementById("cancel")
        .addEventListener("click", closeModal);

    // Close modal when clicking outside the card
    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeModal();
        }

    });

    // Capsule card actions
    document.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = button.dataset.id;

        if (button.dataset.action === "open") {
            openCapsule(id);
        }

        if (button.dataset.action === "delete") {
            deleteCapsule(id);
        }

    });

    // Update capsule type selection
    document.querySelectorAll('input[name="type"]').forEach(radio => {

        radio.addEventListener("change", updateTypeSelection);

    });

    // Set minimum unlock date to today
    const unlockInput = document.getElementById("unlock");

    const today = new Date();

    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    unlockInput.min = localToday;

    // Start application
    updateTypeSelection();
    loadCapsules();

});