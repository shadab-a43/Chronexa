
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
    const teachersPage = document.getElementById("teachers-page");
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

    // Teachers elements
    const teachersList = document.getElementById("teachers-list");
    const teachersMessage = document.getElementById("teachers-message");
    const teacherCount = document.getElementById("teacher-count");
    const teacherSearch = document.getElementById("teacher-search");

    const addTeacherButton = document.getElementById("add-teacher-button");
    const teacherOverlay = document.getElementById("teacher-overlay");
    const teacherForm = document.getElementById("teacher-form");

    const teacherModalTitle = document.getElementById("teacher-modal-title");
    const teacherNameInput = document.getElementById("teacher-name");
    const teacherDepartmentInput = document.getElementById("teacher-department");
    const teacherDesignationInput = document.getElementById("teacher-designation");
    const teacherEmailInput = document.getElementById("teacher-email");
    const teacherPhoneInput = document.getElementById("teacher-phone");
    const teacherDescriptionInput = document.getElementById("teacher-description");

    const closeTeacherModal = document.getElementById("close-teacher-modal");
    const cancelTeacherButton = document.getElementById("cancel-teacher");
    const teacherFormMessage = document.getElementById("teacher-form-message");
    const saveTeacherButton = document.getElementById("save-teacher-button");

    let teachers = [];
    let editingTeacherId = null;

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

    // Navigate between pages.
    function showPage(page) {
        const showDashboard = page === "dashboard";
        const showSubjects = page === "subjects";
        const showTeachers = page === "teachers";

        dashboardPage.hidden = !showDashboard;
        subjectsPage.hidden = !showSubjects;
        teachersPage.hidden = !showTeachers;

        navigationLinks.forEach((link) => {
            link.classList.toggle(
                "active",
                link.dataset.page === page
            );
        });

        const pageNames = {
            dashboard: "Workspace / Dashboard",
            subjects: "Workspace / Subjects",
            teachers: "Workspace / Teachers",
        };

        breadcrumb.textContent = pageNames[page] || "Workspace";

        if (showSubjects) {
            loadSubjects();
        }

        if (showTeachers) {
            loadTeachers();
        }
    }

    navigationLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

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

    // ==============================
    // SUBJECT MANAGEMENT
    // ==============================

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
        saveSubjectButton.disabled = false;
        saveSubjectButton.textContent = "Save Subject";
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

        const currentEditingId = editingSubjectId;
        const isEditing = currentEditingId !== null;

        const url = isEditing
            ? `/api/subjects/${currentEditingId}`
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

            if (!subjectOverlay.hidden) {
                saveSubjectButton.textContent =
                    editingSubjectId !== null ? "Update Subject" : "Save Subject";
            }
        }
    });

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

    // ==============================
    // TEACHER MANAGEMENT
    // ==============================

    function showTeachersMessage(message, type = "") {
        teachersMessage.textContent = message;
        teachersMessage.className = "subjects-message";

        if (type) {
            teachersMessage.classList.add(type);
        }
    }

    function showTeacherFormMessage(message, type = "") {
        teacherFormMessage.textContent = message;
        teacherFormMessage.className = "";

        if (type) {
            teacherFormMessage.classList.add(type);
        }
    }

    // Load teachers from backend.
    async function loadTeachers() {
        teachersList.innerHTML = "";
        showTeachersMessage("Loading teachers...");
        teacherCount.textContent = "Your Teachers";

        try {
            const response = await fetch("/api/teachers/");

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            teachers = await response.json();

            teacherCount.textContent =
                `Your Teachers (${teachers.length})`;

            showTeachersMessage("");
            renderTeachers();

        } catch (error) {
            teachersList.innerHTML = "";

            showTeachersMessage(
                error.message || "Unable to load teachers.",
                "error"
            );
        }
    }

    // Render teacher cards safely.
    function renderTeachers() {
        teachersList.innerHTML = "";

        const searchTerm = teacherSearch.value.trim().toLowerCase();

        const filteredTeachers = teachers.filter((teacher) => {
            const searchableText = [
                teacher.name,
                teacher.department,
                teacher.designation,
                teacher.email,
                teacher.phone,
            ].join(" ").toLowerCase();

            return searchableText.includes(searchTerm);
        });

        if (filteredTeachers.length === 0) {
            const emptyState = document.createElement("div");
            emptyState.className = "subjects-empty";

            const heading = document.createElement("h3");
            const description = document.createElement("p");

            if (teachers.length === 0) {
                heading.textContent = "No teachers added yet";
                description.textContent =
                    "Add your college teachers to organize your academic workspace.";
            } else {
                heading.textContent = "No matching teachers found";
                description.textContent =
                    "Try searching with another name, department or designation.";
            }

            emptyState.append(heading, description);
            teachersList.appendChild(emptyState);
            return;
        }

        filteredTeachers.forEach((teacher) => {
            const card = document.createElement("article");
            card.className = "subject-card";

            const header = document.createElement("div");
            header.className = "subject-card-header";

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = teacher.name;

            const department = document.createElement("p");
            department.className = "teacher-department";
            department.textContent =
                teacher.department || "Department not specified";

            details.append(title, department);

            const designation = document.createElement("span");
            designation.className = "subject-semester";
            designation.textContent =
                teacher.designation || "Teacher";

            header.append(details, designation);

            const contactDetails = document.createElement("div");
            contactDetails.className = "teacher-details";

            const email = document.createElement("span");
            email.textContent = `Email: ${teacher.email || "Not provided"}`;

            const phone = document.createElement("span");
            phone.textContent = `Phone: ${teacher.phone || "Not provided"}`;

            contactDetails.append(email, phone);

            const description = document.createElement("p");
            description.className = "teacher-description";
            description.textContent =
                teacher.description || "No description provided.";

            const footer = document.createElement("div");
            footer.className = "subject-card-footer";

            const label = document.createElement("span");
            label.className = "subject-credits";
            label.textContent = "Teacher Information";

            const actions = document.createElement("div");
            actions.className = "subject-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                openTeacherForm(teacher);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-subject";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteTeacher(teacher);
            });

            actions.append(editButton, deleteButton);
            footer.append(label, actions);

            card.append(header, contactDetails, description, footer);
            teachersList.appendChild(card);
        });
    }

    // Search teachers.
    teacherSearch.addEventListener("input", renderTeachers);

    // Open teacher form.
    function openTeacherForm(teacher = null) {
        teacherForm.reset();
        showTeacherFormMessage("");

        editingTeacherId = teacher ? teacher.id : null;

        if (teacher) {
            teacherModalTitle.textContent = "Edit Teacher";
            saveTeacherButton.textContent = "Update Teacher";

            teacherNameInput.value = teacher.name;
            teacherDepartmentInput.value = teacher.department || "";
            teacherDesignationInput.value = teacher.designation || "";
            teacherEmailInput.value = teacher.email || "";
            teacherPhoneInput.value = teacher.phone || "";
            teacherDescriptionInput.value = teacher.description || "";
        } else {
            teacherModalTitle.textContent = "Add Teacher";
            saveTeacherButton.textContent = "Save Teacher";
        }

        teacherOverlay.hidden = false;
        teacherNameInput.focus();
    }

    // Close teacher form.
    function hideTeacherForm() {
        teacherOverlay.hidden = true;
        teacherForm.reset();
        showTeacherFormMessage("");
        editingTeacherId = null;
        saveTeacherButton.disabled = false;
        saveTeacherButton.textContent = "Save Teacher";
    }

    addTeacherButton.addEventListener("click", () => {
        openTeacherForm();
    });

    closeTeacherModal.addEventListener("click", hideTeacherForm);
    cancelTeacherButton.addEventListener("click", hideTeacherForm);

    teacherOverlay.addEventListener("click", (event) => {
        if (event.target === teacherOverlay) {
            hideTeacherForm();
        }
    });

    // Create or update a teacher.
    teacherForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = teacherNameInput.value.trim();
        const department = teacherDepartmentInput.value.trim();
        const designation = teacherDesignationInput.value.trim();
        const email = teacherEmailInput.value.trim();
        const phone = teacherPhoneInput.value.trim();
        const description = teacherDescriptionInput.value.trim();

        if (name.length < 2) {
            showTeacherFormMessage(
                "Teacher name must contain at least 2 characters.",
                "error"
            );
            teacherNameInput.focus();
            return;
        }

        const payload = {
            name,
            department: department || null,
            designation: designation || null,
            email: email || null,
            phone: phone || null,
            description: description || null,
        };

        const currentEditingId = editingTeacherId;
        const isEditing = currentEditingId !== null;

        const url = isEditing
            ? `/api/teachers/${currentEditingId}`
            : "/api/teachers/";

        saveTeacherButton.disabled = true;
        saveTeacherButton.textContent =
            isEditing ? "Updating..." : "Saving...";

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

            hideTeacherForm();
            await loadTeachers();

            showTeachersMessage(
                isEditing
                    ? "Teacher updated successfully."
                    : "Teacher added successfully.",
                "success"
            );

        } catch (error) {
            showTeacherFormMessage(
                error.message || "Unable to save teacher.",
                "error"
            );
        } finally {
            saveTeacherButton.disabled = false;

            if (!teacherOverlay.hidden) {
                saveTeacherButton.textContent =
                    editingTeacherId !== null ? "Update Teacher" : "Save Teacher";
            }
        }
    });

    // Delete a teacher.
    async function deleteTeacher(teacher) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${teacher.name}"?`
        );

        if (!confirmed) {
            return;
        }

        showTeachersMessage("Deleting teacher...");

        try {
            const response = await fetch(
                `/api/teachers/${teacher.id}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            await loadTeachers();
            showTeachersMessage("Teacher deleted successfully.", "success");

        } catch (error) {
            showTeachersMessage(
                error.message || "Unable to delete teacher.",
                "error"
            );
        }
    }

    // Escape key closes active modal.
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") {
            return;
        }

        if (!teacherOverlay.hidden) {
            hideTeacherForm();
        } else if (!subjectOverlay.hidden) {
            hideSubjectForm();
        } else if (!settingsOverlay.hidden) {
            hideSettings();
        }
    });
});
