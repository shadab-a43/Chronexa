
document.addEventListener("DOMContentLoaded", () => {
    // Dashboard elements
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

    // Navigation elements
    const navigationLinks = document.querySelectorAll(
        ".navigation .nav-link[data-page]"
    );
    const dashboardPage = document.getElementById("dashboard-page");
    const subjectsPage = document.getElementById("subjects-page");
    const breadcrumb = document.getElementById("breadcrumb");

    // Subjects elements
    const subjectsList = document.getElementById("subjects-list");
    const subjectsMessage = document.getElementById("subjects-message");
    const subjectCount = document.getElementById("subject-count");
    const semesterFilter = document.getElementById("semester-filter");

    const addSubjectButton = document.getElementById("add-subject-button");
    const subjectOverlay = document.getElementById("subject-overlay");
    const subjectForm = document.getElementById("subject-form");

    const subjectModalTitle = document.getElementById("subject-modal-title");
    const subjectNameInput = document.getElementById("subject-name");
    const subjectCodeInput = document.getElementById("subject-code");
    const subjectSemesterInput = document.getElementById("subject-semester");
    const subjectCreditsInput = document.getElementById("subject-credits");
    const subjectDescriptionInput = document.getElementById("subject-description");

    const closeSubjectModal = document.getElementById("close-subject-modal");
    const cancelSubjectButton = document.getElementById("cancel-subject");
    const subjectFormMessage = document.getElementById("subject-form-message");
    const saveSubjectButton = document.getElementById("save-subject-button");

    let subjects = [];
    let editingSubjectId = null;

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

    // Settings modal.
    function openSettings() {
        nameInput.value = localStorage.getItem("chronexa-name") || "Student";
        themeSelect.value = localStorage.getItem("chronexa-theme") || "dark";
        settingsMessage.textContent = "";

        settingsOverlay.hidden = false;
        nameInput.focus();
    }

    function hideSettings() {
        settingsOverlay.hidden = true;
        settingsMessage.textContent = "";
    }

    settingsLink.addEventListener("click", openSettings);
    closeSettings.addEventListener("click", hideSettings);
    cancelSettings.addEventListener("click", hideSettings);

    settingsOverlay.addEventListener("click", (event) => {
        if (event.target === settingsOverlay) {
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

        setTimeout(hideSettings, 700);
    });

    // Navigate between dashboard pages.
    function showPage(page) {
        const showSubjects = page === "subjects";

        dashboardPage.hidden = showSubjects;
        subjectsPage.hidden = !showSubjects;

        navigationLinks.forEach((link) => {
            link.classList.toggle(
                "active",
                link.dataset.page === page
            );
        });

        breadcrumb.textContent = showSubjects
            ? "Workspace / Subjects"
            : "Workspace / Dashboard";

        if (showSubjects) {
            loadSubjects();
        }
    }

    navigationLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    // Subject messages.
    function showSubjectsMessage(message, type = "") {
        subjectsMessage.textContent = message;
        subjectsMessage.className = "subjects-message";

        if (type) {
            subjectsMessage.classList.add(type);
        }
    }

    function showSubjectFormMessage(message, type = "") {
        subjectFormMessage.textContent = message;
        subjectFormMessage.className = "";

        if (type) {
            subjectFormMessage.classList.add(type);
        }
    }

    // API error handling.
    async function getErrorMessage(response) {
        try {
            const data = await response.json();

            if (data.detail) {
                return data.detail;
            }

            return data.error?.message || "Something went wrong.";
        } catch {
            return "Something went wrong. Please try again.";
        }
    }

    // Load subjects from backend.
    async function loadSubjects() {
        subjectsList.innerHTML = "";
        showSubjectsMessage("Loading subjects...");
        subjectCount.textContent = "Your Subjects";

        try {
            const response = await fetch("/api/subjects/");

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            subjects = await response.json();

            subjectCount.textContent =
                `Your Subjects (${subjects.length})`;

            showSubjectsMessage("");
            renderSubjects();

        } catch (error) {
            subjectsList.innerHTML = "";

            showSubjectsMessage(
                error.message || "Unable to load subjects.",
                "error"
            );
        }
    }

    // Render subject cards safely.
    function renderSubjects() {
        subjectsList.innerHTML = "";

        const selectedSemester = semesterFilter.value;

        const filteredSubjects = subjects.filter((subject) => {
            return selectedSemester === "all" ||
                String(subject.semester) === selectedSemester;
        });

        if (filteredSubjects.length === 0) {
            const emptyState = document.createElement("div");
            emptyState.className = "subjects-empty";

            const heading = document.createElement("h3");
            const description = document.createElement("p");

            if (subjects.length === 0) {
                heading.textContent = "No subjects added yet";
                description.textContent =
                    "Start building your academic workspace by adding your first subject.";
            } else {
                heading.textContent = "No subjects in this semester";
                description.textContent =
                    "Try selecting another semester to view your subjects.";
            }

            emptyState.append(heading, description);
            subjectsList.appendChild(emptyState);
            return;
        }

        filteredSubjects.forEach((subject) => {
            const card = document.createElement("article");
            card.className = "subject-card";

            const header = document.createElement("div");
            header.className = "subject-card-header";

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = subject.name;

            const code = document.createElement("p");
            code.className = "subject-code";
            code.textContent = subject.code || "No subject code";

            details.append(title, code);

            const semester = document.createElement("span");
            semester.className = "subject-semester";
            semester.textContent = `Semester ${subject.semester}`;

            header.append(details, semester);

            const description = document.createElement("p");
            description.className = "subject-description";
            description.textContent =
                subject.description || "No description provided.";

            const footer = document.createElement("div");
            footer.className = "subject-card-footer";

            const credits = document.createElement("span");
            credits.className = "subject-credits";
            credits.textContent = subject.credits
                ? `${subject.credits} Credits`
                : "Credits not specified";

            const actions = document.createElement("div");
            actions.className = "subject-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                openSubjectForm(subject);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-subject";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteSubject(subject);
            });

            actions.append(editButton, deleteButton);
            footer.append(credits, actions);

            card.append(header, description, footer);
            subjectsList.appendChild(card);
        });
    }

    semesterFilter.addEventListener("change", renderSubjects);

    // Subject form modal.
    function openSubjectForm(subject = null) {
        subjectForm.reset();
        showSubjectFormMessage("");

        editingSubjectId = subject ? subject.id : null;

        if (subject) {
            subjectModalTitle.textContent = "Edit Subject";
            saveSubjectButton.textContent = "Update Subject";

            subjectNameInput.value = subject.name;
            subjectCodeInput.value = subject.code || "";
            subjectSemesterInput.value = String(subject.semester);
            subjectCreditsInput.value = subject.credits ?? "";
            subjectDescriptionInput.value = subject.description || "";
        } else {
            subjectModalTitle.textContent = "Add Subject";
            saveSubjectButton.textContent = "Save Subject";
        }

        subjectOverlay.hidden = false;
        subjectNameInput.focus();
    }

    function hideSubjectForm() {
        subjectOverlay.hidden = true;
        subjectForm.reset();
        showSubjectFormMessage("");
        editingSubjectId = null;
    }

    addSubjectButton.addEventListener("click", () => {
        openSubjectForm();
    });

    closeSubjectModal.addEventListener("click", hideSubjectForm);
    cancelSubjectButton.addEventListener("click", hideSubjectForm);

    subjectOverlay.addEventListener("click", (event) => {
        if (event.target === subjectOverlay) {
            hideSubjectForm();
        }
    });

    // Create or update a subject.
    subjectForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = subjectNameInput.value.trim();
        const code = subjectCodeInput.value.trim();
        const semester = Number(subjectSemesterInput.value);
        const creditsValue = subjectCreditsInput.value.trim();
        const description = subjectDescriptionInput.value.trim();

        if (name.length < 2) {
            showSubjectFormMessage(
                "Subject name must contain at least 2 characters.",
                "error"
            );
            subjectNameInput.focus();
            return;
        }

        if (!semester || semester < 1 || semester > 12) {
            showSubjectFormMessage(
                "Please select a valid semester.",
                "error"
            );
            subjectSemesterInput.focus();
            return;
        }

        const credits = creditsValue ? Number(creditsValue) : null;

        if (credits !== null && (!Number.isInteger(credits) || credits < 1)) {
            showSubjectFormMessage(
                "Credits must be a positive whole number.",
                "error"
            );
            subjectCreditsInput.focus();
            return;
        }

        const payload = {
            name,
            code: code || null,
            semester,
            credits,
            description: description || null,
        };

        const isEditing = editingSubjectId !== null;
        const url = isEditing
            ? `/api/subjects/${editingSubjectId}`
            : "/api/subjects/";

        saveSubjectButton.disabled = true;
        saveSubjectButton.textContent = isEditing ? "Updating..." : "Saving...";

        try {
            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            hideSubjectForm();

            await loadSubjects();

            showSubjectsMessage(
                isEditing
                    ? "Subject updated successfully."
                    : "Subject added successfully.",
                "success"
            );

        } catch (error) {
            showSubjectFormMessage(
                error.message || "Unable to save subject.",
                "error"
            );
        } finally {
            saveSubjectButton.disabled = false;
            saveSubjectButton.textContent = editingSubjectId !== null
                ? "Update Subject"
                : "Save Subject";
        }
    });

    // Delete a subject.
    async function deleteSubject(subject) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${subject.name}"?`
        );

        if (!confirmed) {
            return;
        }

        showSubjectsMessage("Deleting subject...");

        try {
            const response = await fetch(
                `/api/subjects/${subject.id}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            await loadSubjects();
            showSubjectsMessage("Subject deleted successfully.", "success");

        } catch (error) {
            showSubjectsMessage(
                error.message || "Unable to delete subject.",
                "error"
            );
        }
    }

    // Escape key closes active modal.
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") {
            return;
        }

        if (!subjectOverlay.hidden) {
            hideSubjectForm();
        } else if (!settingsOverlay.hidden) {
            hideSettings();
        }
    });
});
