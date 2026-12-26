
document.addEventListener("DOMContentLoaded", () => {
    const themeToggle = document.getElementById("theme-toggle");
    const currentDate = document.getElementById("current-date");

    const settingsLink = document.getElementById("settings-link");
    const settingsOverlay = document.getElementById("settings-overlay");
    const settingsForm = document.getElementById("settings-form");

    const closeSettings = document.getElementById("close-settings");
    const cancelSettings = document.getElementById("cancel-settings");

    const nameInput = document.getElementById("name-input");
    const themeSelect = document.getElementById("theme-select");
    const settingsMessage = document.getElementById("settings-message");

    const studentName = document.getElementById("student-name");
    const studentGreeting = document.getElementById("student-greeting");
    const userAvatar = document.getElementById("user-avatar");

    // Display current date.
    function updateDate() {
        const today = new Date();

        currentDate.textContent = today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).toUpperCase();
    }

    // Apply selected theme.
    function applyTheme(theme) {
        const selectedTheme = theme === "light" ? "light" : "dark";

        document.body.classList.toggle(
            "light-theme",
            selectedTheme === "light"
        );

        themeToggle.innerHTML = selectedTheme === "light"
            ? "☾ <span>Dark Mode</span>"
            : "☼ <span>Light Mode</span>";

        themeSelect.value = selectedTheme;
    }

    // Apply display name.
    function applyName(name) {
        const safeName = name.trim() || "Student";

        studentName.textContent = safeName;
        studentGreeting.textContent = safeName;
        userAvatar.textContent = safeName.charAt(0).toUpperCase();
    }

    // Load saved preferences.
    const savedTheme = localStorage.getItem("chronexa-theme") || "dark";
    const savedName = localStorage.getItem("chronexa-name") || "Student";

    applyTheme(savedTheme);
    applyName(savedName);
    updateDate();

    // Theme toggle.
    themeToggle.addEventListener("click", () => {
        const currentTheme = document.body.classList.contains("light-theme")
            ? "light"
            : "dark";

        const newTheme = currentTheme === "light" ? "dark" : "light";

        localStorage.setItem("chronexa-theme", newTheme);
        applyTheme(newTheme);
    });

    // Open settings.
    function openSettings() {
        nameInput.value = localStorage.getItem("chronexa-name") || "Student";
        themeSelect.value = localStorage.getItem("chronexa-theme") || "dark";
        settingsMessage.textContent = "";

        settingsOverlay.hidden = false;
        nameInput.focus();
    }

    // Close settings.
    function hideSettings() {
        settingsOverlay.hidden = true;
        settingsMessage.textContent = "";
    }

    settingsLink.addEventListener("click", openSettings);
    closeSettings.addEventListener("click", hideSettings);
    cancelSettings.addEventListener("click", hideSettings);

    // Close when clicking outside the modal.
    settingsOverlay.addEventListener("click", (event) => {
        if (event.target === settingsOverlay) {
            hideSettings();
        }
    });

    // Close using Escape key.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !settingsOverlay.hidden) {
            hideSettings();
        }
    });

    // Save personalization settings.
    settingsForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const theme = themeSelect.value;

        if (!name) {
            settingsMessage.textContent = "Please enter your display name.";
            nameInput.focus();
            return;
        }

        localStorage.setItem("chronexa-name", name);
        localStorage.setItem("chronexa-theme", theme);

        applyName(name);
        applyTheme(theme);

        settingsMessage.textContent = "Settings saved successfully.";

        setTimeout(() => {
            hideSettings();
        }, 700);
    });
});
