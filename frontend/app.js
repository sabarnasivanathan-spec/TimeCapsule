
const API = "/api/capsules";

let capsules = [];
let currentView = "home";

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const modal = $("create-modal");
    const form = $("capsule-form");
    const toast = $("toast");

    const showToast = message => {
        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(() => toast.classList.remove("show"), 3000);
    };

    const escapeHTML = value =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    // GET CAPSULES FROM C++ BACKEND
    async function loadCapsules() {
        try {
            const response = await fetch(API);

            if (!response.ok)
                throw new Error("Backend could not load capsules");

            capsules = await response.json();
            displayCapsules();

        } catch (error) {
            console.error("GET ERROR:", error);
            showToast("Backend connection failed!");
        }
    }

    // CREATE CAPSULE CARD
    function createCard(c) {
        const icons = {
            Text: "✉",
            Goal: "✧",
            Memory: "♡"
        };

        return `
        <article class="capsule-card">

            <div class="card-top">
                <span class="card-type">
                    ${icons[c.type] || "✦"}
                    ${escapeHTML(c.type)}
                </span>

                <span class="card-status ${c.unlocked ? "unlocked" : "locked"}">
                    ${c.unlocked ? "♡ Ready to open" : "◷ Still sealed"}
                </span>
            </div>

            <h3>${escapeHTML(c.title)}</h3>

            <p class="card-message">
                ${escapeHTML(c.message)}
            </p>

            <div class="card-date">
                Created: ${escapeHTML(c.creationDate)}
            </div>

            <div class="card-date">
                Unlock date: ${escapeHTML(c.unlockDate)}
            </div>

            <div class="card-actions">

                ${c.unlocked ? `
                    <button class="primary small"
                        data-action="open"
                        data-id="${c.id}">
                        Open capsule ♡
                    </button>
                ` : `
                    <span class="sealed-label">Keep it safe ✦</span>
                `}

                <button class="delete-button"
                    data-action="delete"
                    data-id="${c.id}">
                    Delete
                </button>

            </div>
        </article>`;
    }

    // DISPLAY CAPSULES
    function displayCapsules() {

        const unlocked = capsules.filter(c => c.unlocked);
        const locked = capsules.filter(c => !c.unlocked);

        $("total-count").textContent = capsules.length;
        $("locked-count").textContent = locked.length;
        $("open-count").textContent = unlocked.length;

        $("recent-grid").innerHTML = capsules.length
            ? [...capsules].reverse().slice(0, 3).map(createCard).join("")
            : `<p class="empty-state">
                No capsules yet. Create your first little memory!
               </p>`;

        let visible = capsules;

        if (currentView === "locked") visible = locked;
        if (currentView === "unlocked") visible = unlocked;

        if (currentView !== "home") {
            $("all-grid").innerHTML = visible.length
                ? [...visible].reverse().map(createCard).join("")
                : `<p class="empty-state">Nothing here just yet ♡</p>`;
        }
    }

    // NAVIGATION
    function changeView(view) {

        currentView = view;

        $("home-view").classList.toggle("hidden", view !== "home");
        $("list-view").classList.toggle("hidden", view === "home");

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

        $("eyebrow").textContent = titles[view][0];
        $("page-title").textContent = titles[view][1];
        $("list-title").textContent = titles[view][1];

        const descriptions = {
            all: "Everything you've saved, in one place.",
            locked: "These little memories are waiting for their day.",
            unlocked: "Your capsules are ready to be opened."
        };

        $("list-description").textContent =
            descriptions[view] || "";

        displayCapsules();
    }

    // MODAL
    function openModal() {
        modal.classList.remove("hidden");
    }

    function closeModal() {
        modal.classList.add("hidden");
    }

    // UPDATE TYPE SELECTION
    function updateTypeSelection() {
        document.querySelectorAll(".type-option").forEach(option => {
            const radio = option.querySelector('input[type="radio"]');

            option.classList.toggle("selected", radio.checked);
        });
    }

    // CREATE CAPSULE - POST REQUEST TO C++ BACKEND
    form.addEventListener("submit", async event => {

        event.preventDefault();

        const selectedType =
            document.querySelector('input[name="type"]:checked');

        if (!selectedType) {
            showToast("Select a capsule type!");
            return;
        }

        const title = $("title").value.trim();
        const message = $("message").value.trim();
        const unlockDate = $("unlock").value;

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
                    type: selectedType.value,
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

            document.querySelector(
                'input[name="type"][value="Text"]'
            ).checked = true;

            updateTypeSelection();
            closeModal();

            await loadCapsules();
            changeView("all");

        } catch (error) {
            console.error("POST ERROR:", error);
            showToast(error.message || "Could not create capsule!");
        }
    });

    // DELETE CAPSULE
    async function deleteCapsule(id) {

        if (!confirm("Are you sure you want to delete this capsule?"))
            return;

        try {
            const response = await fetch(`${API}/${id}`, {
                method: "DELETE"
            });

            if (!response.ok)
                throw new Error("Delete failed");

            showToast("Capsule deleted successfully!");

            await loadCapsules();

        } catch (error) {
            console.error("DELETE ERROR:", error);
            showToast("Could not delete capsule!");
        }
    }

    // OPEN CAPSULE
    function openCapsule(id) {

        const c = capsules.find(item => item.id === id);

        if (!c) return;

        if (!c.unlocked) {
            showToast("This capsule is still sealed!");
            return;
        }

        alert(
            "♡ " + c.title +
            "\n\n" + c.message +
            "\n\nCreated: " + c.creationDate
        );
    }

    // ALL BUTTON EVENTS
    document.addEventListener("click", event => {

        const button = event.target.closest("button");

        if (!button) return;

        if (button.dataset.view) {
            changeView(button.dataset.view);
            return;
        }

        if (button.id === "new-top" ||
            button.id === "hero-create" ||
            button.id === "new-list") {
            openModal();
            return;
        }

        if (button.id === "close-modal" ||
            button.id === "cancel") {
            closeModal();
            return;
        }

        const action = button.dataset.action;
        const id = Number(button.dataset.id);

        if (action === "open") openCapsule(id);
        if (action === "delete") deleteCapsule(id);
    });

    // CLOSE MODAL BY CLICKING OUTSIDE
    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    // TYPE RADIO BUTTONS
    document.querySelectorAll('input[name="type"]').forEach(radio => {
        radio.addEventListener("change", updateTypeSelection);
    });

    // MINIMUM UNLOCK DATE
    const today = new Date();

    $("unlock").min = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    // INITIALISE
    updateTypeSelection();
    loadCapsules();

    console.log("TimeCapsule frontend connected!");

});
