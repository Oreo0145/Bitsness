/* ===== Commission modal: shows when the Submit button is pressed AND the form is filled ===== */
(function () {
    const submitBtn = document.querySelector(".submitBtn");
    if (!submitBtn) return; // this page has no commission submit button

    // The form (if the button is inside one), otherwise the whole Commission section
    const form = submitBtn.closest("form");
    const root = form || submitBtn.closest(".Commission") || document.body;

    // ---- Build the modal once ----
    const overlay = document.createElement("div");
    overlay.className = "modalOverlay";
    overlay.innerHTML = `
        <div class="modalBox" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
            <h2 id="modalTitle">Commission submitted!</h2>
            <p class="modalLead">Your world will come True soon!</p>
            <p class="modalSmall">thank you for using my demo website, you wont actually get your commission. Sorry :P</p>
            <button type="button" id="modalClose">Close</button>
        </div>`;
    document.body.appendChild(overlay);
    const closeBtn = overlay.querySelector("#modalClose");

    function openModal() {
        overlay.classList.add("open");
        closeBtn.focus();
    }
    function closeModal() {
        overlay.classList.remove("open");
        resetFields();
    }

    // ---- Check that everything is filled; returns the first problem field, or null ----
    function findEmptyField() {
        const fields = root.querySelectorAll("input, textarea, select");
        const radioGroups = {};
        for (const f of fields) {
            const type = (f.type || "").toLowerCase();
            if (["submit", "button", "hidden", "checkbox", "file"].includes(type)) continue;

            if (type === "radio") {
                radioGroups[f.name] = radioGroups[f.name] || { checked: false, first: f };
                if (f.checked) radioGroups[f.name].checked = true;
                continue;
            }
            if (!f.value.trim() || !f.checkValidity()) return f; // empty or invalid (e.g. bad email)
        }
        for (const name in radioGroups) {
            if (!radioGroups[name].checked) return radioGroups[name].first;
        }
        return null;
    }

    function resetFields() {
        if (form) {
            form.reset();
        } else {
            root.querySelectorAll("input, textarea").forEach(function (f) {
                if (f.type === "radio" || f.type === "checkbox") f.checked = false;
                else if (f.type !== "submit" && f.type !== "button") f.value = "";
            });
        }
    }

    // ---- Submit button ----
    submitBtn.addEventListener("click", function (e) {
        e.preventDefault(); // never reload the page

        const bad = findEmptyField();
        if (bad) {
            // Not filled in: highlight the field instead of showing the modal
            bad.classList.add("fieldError");
            bad.focus();
            bad.addEventListener("input", function clear() {
                bad.classList.remove("fieldError");
                bad.removeEventListener("input", clear);
            });
            return;
        }
        openModal();
    });

    // Stops pressing Enter inside a field from reloading the page
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); });

    // ---- Ways to close the modal ----
    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeModal();
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && overlay.classList.contains("open")) closeModal();
    });
})();