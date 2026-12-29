
document.addEventListener("DOMContentLoaded", () => {
    // ==============================
    // DASHBOARD & PERSONALIZATION
    // ==============================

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

    // Navigation
    const navigationLinks = document.querySelectorAll(
        ".navigation .nav-link[data-page]"
    );

    const dashboardPage = document.getElementById("dashboard-page");
    const subjectsPage = document.getElementById("subjects-page");
    const teachersPage = document.getElementById("teachers-page");
    const classroomsPage = document.getElementById("classrooms-page");
    const breadcrumb = document.getElementById("breadcrumb");

    // ==============================
    // SUBJECT ELEMENTS
    // ==============================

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

    // ==============================
    // TEACHER ELEMENTS
    // ==============================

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

    // ==============================
    // CLASSROOM ELEMENTS
    // ==============================

    const classroomsList = document.getElementById("classrooms-list");
    const classroomsMessage = document.getElementById("classrooms-message");
    const classroomCount = document.getElementById("classroom-count");
    const classroomSearch = document.getElementById("classroom-search");

    const addClassroomButton = document.getElementById("add-classroom-button");
    const classroomOverlay = document.getElementById("classroom-overlay");
    const classroomForm = document.getElementById("classroom-form");

    const classroomModalTitle = document.getElementById("classroom-modal-title");
    const classroomNameInput = document.getElementById("classroom-name");
    const classroomBuildingInput = document.getElementById("classroom-building");
    const classroomFloorInput = document.getElementById("classroom-floor");
    const classroomCapacityInput = document.getElementById("classroom-capacity");
    const classroomRoomTypeInput = document.getElementById("classroom-room-type");
    const classroomDescriptionInput = document.getElementById("classroom-description");

    const closeClassroomModal = document.getElementById("close-classroom-modal");
    const cancelClassroomButton = document.getElementById("cancel-classroom");
    const classroomFormMessage = document.getElementById("classroom-form-message");
    const saveClassroomButton = document.getElementById("save-classroom-button");

    let classrooms = [];
    let editingClassroomId = null;

    // ==============================
    // DATE & THEME
    // ==============================

    function updateDate() {
        const today = new Date();

        currentDate.textContent = today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).toUpperCase();
    }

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

    function applyName(name) {
        const safeName = name.trim() || "Student";

        studentName.textContent = safeName;
        studentGreeting.textContent = safeName;
        userAvatar.textContent = safeName.charAt(0).toUpperCase();
    }

    const savedTheme = localStorage.getItem("chronexa-theme") || "dark";
    const savedName = localStorage.getItem("chronexa-name") || "Student";

    applyTheme(savedTheme);
    applyName(savedName);
    updateDate();

    themeToggle.addEventListener("click", () => {
        const currentTheme = document.body.classList.contains("light-theme")
            ? "light"
            : "dark";

        const newTheme = currentTheme === "light" ? "dark" : "light";

        localStorage.setItem("chronexa-theme", newTheme);
        applyTheme(newTheme);
    });

    // ==============================
    // SETTINGS MODAL
    // ==============================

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

    // ==============================
    // PAGE NAVIGATION
    // ==============================

    function showPage(page) {
        const showDashboard = page === "dashboard";
        const showSubjects = page === "subjects";
        const showTeachers = page === "teachers";
        const showClassrooms = page === "classrooms";

        dashboardPage.hidden = !showDashboard;
        subjectsPage.hidden = !showSubjects;
        teachersPage.hidden = !showTeachers;
        classroomsPage.hidden = !showClassrooms;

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
            classrooms: "Workspace / Classrooms",
        };

        breadcrumb.textContent = pageNames[page] || "Workspace";

        if (showSubjects) loadSubjects();
        if (showTeachers) loadTeachers();
        if (showClassrooms) loadClassrooms();
    }

    navigationLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    // ==============================
    // API ERROR HANDLING
    // ==============================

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

        if (type) subjectsMessage.classList.add(type);
    }

    function showSubjectFormMessage(message, type = "") {
        subjectFormMessage.textContent = message;
        subjectFormMessage.className = "";

        if (type) subjectFormMessage.classList.add(type);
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

            subjectCount.textContent = `Your Subjects (${subjects.length})`;

            showSubjectsMessage("");
            renderSubjects();

        } catch (error) {
            subjectsList.innerHTML = "";
            showSubjectsMessage(error.message, "error");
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
            editButton.addEventListener("click", () => openSubjectForm(subject));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-subject";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteSubject(subject));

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

    addSubjectButton.addEventListener("click", () => openSubjectForm());

    closeSubjectModal.addEventListener("click", hideSubjectForm);
    cancelSubjectButton.addEventListener("click", hideSubjectForm);

    subjectOverlay.addEventListener("click", (event) => {
        if (event.target === subjectOverlay) hideSubjectForm();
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
                "Subject name must contain at least 2 characters.", "error"
            );
            subjectNameInput.focus();
            return;
        }

        if (!semester || semester < 1 || semester > 12) {
            showSubjectFormMessage("Please select a valid semester.", "error");
            subjectSemesterInput.focus();
            return;
        }

        const credits = creditsValue ? Number(creditsValue) : null;

        if (credits !== null && (!Number.isInteger(credits) || credits < 1)) {
            showSubjectFormMessage(
                "Credits must be a positive whole number.", "error"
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

        saveSubjectButton.disabled = true;
        saveSubjectButton.textContent = isEditing ? "Updating..." : "Saving...";

        try {
            const response = await fetch(
                isEditing
                    ? `/api/subjects/${currentEditingId}`
                    : "/api/subjects/",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            hideSubjectForm();
            await loadSubjects();

            showSubjectsMessage(
                isEditing ? "Subject updated successfully." :
                    "Subject added successfully.",
                "success"
            );

        } catch (error) {
            showSubjectFormMessage(error.message, "error");
        } finally {
            saveSubjectButton.disabled = false;

            if (!subjectOverlay.hidden) {
                saveSubjectButton.textContent =
                    editingSubjectId !== null ? "Update Subject" : "Save Subject";
            }
        }
    });

    async function deleteSubject(subject) {
        if (!window.confirm(`Are you sure you want to delete "${subject.name}"?`)) {
            return;
        }

        showSubjectsMessage("Deleting subject...");

        try {
            const response = await fetch(`/api/subjects/${subject.id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            await loadSubjects();
            showSubjectsMessage("Subject deleted successfully.", "success");

        } catch (error) {
            showSubjectsMessage(error.message, "error");
        }
    }

    // ==============================
    // TEACHER MANAGEMENT
    // ==============================

    function showTeachersMessage(message, type = "") {
        teachersMessage.textContent = message;
        teachersMessage.className = "subjects-message";

        if (type) teachersMessage.classList.add(type);
    }

    function showTeacherFormMessage(message, type = "") {
        teacherFormMessage.textContent = message;
        teacherFormMessage.className = "";

        if (type) teacherFormMessage.classList.add(type);
    }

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

            teacherCount.textContent = `Your Teachers (${teachers.length})`;

            showTeachersMessage("");
            renderTeachers();

        } catch (error) {
            teachersList.innerHTML = "";
            showTeachersMessage(error.message, "error");
        }
    }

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

            heading.textContent = teachers.length === 0
                ? "No teachers added yet"
                : "No matching teachers found";

            description.textContent = teachers.length === 0
                ? "Add your college teachers to organize your academic workspace."
                : "Try searching with another name, department or designation.";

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
            designation.textContent = teacher.designation || "Teacher";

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
            editButton.addEventListener("click", () => openTeacherForm(teacher));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-subject";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteTeacher(teacher));

            actions.append(editButton, deleteButton);
            footer.append(label, actions);

            card.append(header, contactDetails, description, footer);
            teachersList.appendChild(card);
        });
    }

    teacherSearch.addEventListener("input", renderTeachers);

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

    function hideTeacherForm() {
        teacherOverlay.hidden = true;
        teacherForm.reset();
        showTeacherFormMessage("");
        editingTeacherId = null;
        saveTeacherButton.disabled = false;
        saveTeacherButton.textContent = "Save Teacher";
    }

    addTeacherButton.addEventListener("click", () => openTeacherForm());

    closeTeacherModal.addEventListener("click", hideTeacherForm);
    cancelTeacherButton.addEventListener("click", hideTeacherForm);

    teacherOverlay.addEventListener("click", (event) => {
        if (event.target === teacherOverlay) hideTeacherForm();
    });

    teacherForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = teacherNameInput.value.trim();

        if (name.length < 2) {
            showTeacherFormMessage(
                "Teacher name must contain at least 2 characters.", "error"
            );
            teacherNameInput.focus();
            return;
        }

        const payload = {
            name,
            department: teacherDepartmentInput.value.trim() || null,
            designation: teacherDesignationInput.value.trim() || null,
            email: teacherEmailInput.value.trim() || null,
            phone: teacherPhoneInput.value.trim() || null,
            description: teacherDescriptionInput.value.trim() || null,
        };

        const currentEditingId = editingTeacherId;
        const isEditing = currentEditingId !== null;

        saveTeacherButton.disabled = true;
        saveTeacherButton.textContent = isEditing ? "Updating..." : "Saving...";

        try {
            const response = await fetch(
                isEditing
                    ? `/api/teachers/${currentEditingId}`
                    : "/api/teachers/",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            hideTeacherForm();
            await loadTeachers();

            showTeachersMessage(
                isEditing ? "Teacher updated successfully." :
                    "Teacher added successfully.",
                "success"
            );

        } catch (error) {
            showTeacherFormMessage(error.message, "error");
        } finally {
            saveTeacherButton.disabled = false;

            if (!teacherOverlay.hidden) {
                saveTeacherButton.textContent =
                    editingTeacherId !== null ? "Update Teacher" : "Save Teacher";
            }
        }
    });

    async function deleteTeacher(teacher) {
        if (!window.confirm(`Are you sure you want to delete "${teacher.name}"?`)) {
            return;
        }

        showTeachersMessage("Deleting teacher...");

        try {
            const response = await fetch(`/api/teachers/${teacher.id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            await loadTeachers();
            showTeachersMessage("Teacher deleted successfully.", "success");

        } catch (error) {
            showTeachersMessage(error.message, "error");
        }
    }

    // ==============================
    // CLASSROOM MANAGEMENT
    // ==============================

    function showClassroomsMessage(message, type = "") {
        classroomsMessage.textContent = message;
        classroomsMessage.className = "subjects-message";

        if (type) classroomsMessage.classList.add(type);
    }

    function showClassroomFormMessage(message, type = "") {
        classroomFormMessage.textContent = message;
        classroomFormMessage.className = "";

        if (type) classroomFormMessage.classList.add(type);
    }

    // Load classrooms from the API.
    async function loadClassrooms() {
        classroomsList.innerHTML = "";
        showClassroomsMessage("Loading classrooms...");
        classroomCount.textContent = "Your Classrooms";

        try {
            const response = await fetch("/api/classrooms/");

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            classrooms = await response.json();

            classroomCount.textContent =
                `Your Classrooms (${classrooms.length})`;

            showClassroomsMessage("");
            renderClassrooms();

        } catch (error) {
            classroomsList.innerHTML = "";
            showClassroomsMessage(
                error.message || "Unable to load classrooms.",
                "error"
            );
        }
    }

    // Convert room type into readable text.
    function getRoomTypeLabel(roomType) {
        const labels = {
            classroom: "Classroom",
            lab: "Laboratory",
            lecture_hall: "Lecture Hall",
        };

        return labels[roomType] || "Other";
    }

    // Render classroom cards.
    function renderClassrooms() {
        classroomsList.innerHTML = "";

        const searchTerm = classroomSearch.value.trim().toLowerCase();

        const filteredClassrooms = classrooms.filter((room) => {
            const searchableText = [
                room.name,
                room.building,
                room.room_type,
                room.description,
                room.floor,
                room.capacity,
            ].join(" ").toLowerCase();

            return searchableText.includes(searchTerm);
        });

        if (filteredClassrooms.length === 0) {
            const emptyState = document.createElement("div");
            emptyState.className = "subjects-empty";

            const heading = document.createElement("h3");
            const description = document.createElement("p");

            if (classrooms.length === 0) {
                heading.textContent = "No classrooms added yet";
                description.textContent =
                    "Add your first classroom, laboratory or lecture hall.";
            } else {
                heading.textContent = "No matching classrooms found";
                description.textContent =
                    "Try searching with another room name or building.";
            }

            emptyState.append(heading, description);
            classroomsList.appendChild(emptyState);
            return;
        }

        filteredClassrooms.forEach((room) => {
            const card = document.createElement("article");
            card.className = "subject-card classroom-card";

            // Header
            const header = document.createElement("div");
            header.className = "subject-card-header";

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = room.name;

            const building = document.createElement("p");
            building.className = "subject-code";
            building.textContent =
                room.building || "Building not specified";

            details.append(title, building);

            const type = document.createElement("span");
            type.className = "subject-semester";
            type.textContent = getRoomTypeLabel(room.room_type);

            header.append(details, type);

            // Room information
            const roomDetails = document.createElement("div");
            roomDetails.className = "classroom-details";

            const capacity = document.createElement("span");
            capacity.textContent = `Capacity: ${room.capacity} people`;

            const floor = document.createElement("span");
            floor.textContent = room.floor !== null && room.floor !== undefined
                ? `Floor: ${room.floor}`
                : "Floor: Not specified";

            roomDetails.append(capacity, floor);

            // Description
            const description = document.createElement("p");
            description.className = "subject-description";
            description.textContent =
                room.description || "No description provided.";

            // Footer
            const footer = document.createElement("div");
            footer.className = "subject-card-footer";

            const label = document.createElement("span");
            label.className = "subject-credits";
            label.textContent = "Room Information";

            const actions = document.createElement("div");
            actions.className = "subject-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                openClassroomForm(room);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-subject";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteClassroom(room);
            });

            actions.append(editButton, deleteButton);
            footer.append(label, actions);

            card.append(header, roomDetails, description, footer);
            classroomsList.appendChild(card);
        });
    }

    // Classroom search.
    classroomSearch.addEventListener("input", renderClassrooms);

    // Open classroom form.
    function openClassroomForm(room = null) {
        classroomForm.reset();
        showClassroomFormMessage("");

        editingClassroomId = room ? room.id : null;

        if (room) {
            classroomModalTitle.textContent = "Edit Classroom";
            saveClassroomButton.textContent = "Update Classroom";

            classroomNameInput.value = room.name;
            classroomBuildingInput.value = room.building || "";
            classroomFloorInput.value = room.floor ?? "";
            classroomCapacityInput.value = room.capacity;
            classroomRoomTypeInput.value = room.room_type;
            classroomDescriptionInput.value = room.description || "";
        } else {
            classroomModalTitle.textContent = "Add Classroom";
            saveClassroomButton.textContent = "Save Classroom";
        }

        classroomOverlay.hidden = false;
        classroomNameInput.focus();
    }

    // Close classroom form.
    function hideClassroomForm() {
        classroomOverlay.hidden = true;
        classroomForm.reset();
        showClassroomFormMessage("");

        editingClassroomId = null;

        saveClassroomButton.disabled = false;
        saveClassroomButton.textContent = "Save Classroom";
    }

    addClassroomButton.addEventListener("click", () => {
        openClassroomForm();
    });

    closeClassroomModal.addEventListener("click", hideClassroomForm);
    cancelClassroomButton.addEventListener("click", hideClassroomForm);

    classroomOverlay.addEventListener("click", (event) => {
        if (event.target === classroomOverlay) {
            hideClassroomForm();
        }
    });

    // Create or update classroom.
    classroomForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = classroomNameInput.value.trim();
        const building = classroomBuildingInput.value.trim();
        const floorValue = classroomFloorInput.value.trim();
        const capacityValue = classroomCapacityInput.value.trim();
        const roomType = classroomRoomTypeInput.value;
        const description = classroomDescriptionInput.value.trim();

        if (name.length < 2) {
            showClassroomFormMessage(
                "Room name must contain at least 2 characters.",
                "error"
            );
            classroomNameInput.focus();
            return;
        }

        const capacity = Number(capacityValue);

        if (!capacityValue || !Number.isInteger(capacity) || capacity < 1) {
            showClassroomFormMessage(
                "Capacity must be a positive whole number.",
                "error"
            );
            classroomCapacityInput.focus();
            return;
        }

        const floor = floorValue === "" ? null : Number(floorValue);

        if (
            floor !== null &&
            (!Number.isInteger(floor) || floor < 0)
        ) {
            showClassroomFormMessage(
                "Floor must be zero or a positive whole number.",
                "error"
            );
            classroomFloorInput.focus();
            return;
        }

        const validRoomTypes = [
            "classroom",
            "lab",
            "lecture_hall",
        ];

        if (!validRoomTypes.includes(roomType)) {
            showClassroomFormMessage(
                "Please select a valid room type.",
                "error"
            );
            classroomRoomTypeInput.focus();
            return;
        }

        const payload = {
            name,
            building: building || null,
            floor,
            capacity,
            room_type: roomType,
            description: description || null,
        };

        const currentEditingId = editingClassroomId;
        const isEditing = currentEditingId !== null;

        saveClassroomButton.disabled = true;
        saveClassroomButton.textContent =
            isEditing ? "Updating..." : "Saving...";

        try {
            const response = await fetch(
                isEditing
                    ? `/api/classrooms/${currentEditingId}`
                    : "/api/classrooms/",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            hideClassroomForm();
            await loadClassrooms();

            showClassroomsMessage(
                isEditing
                    ? "Classroom updated successfully."
                    : "Classroom added successfully.",
                "success"
            );

        } catch (error) {
            showClassroomFormMessage(
                error.message || "Unable to save classroom.",
                "error"
            );
        } finally {
            saveClassroomButton.disabled = false;

            if (!classroomOverlay.hidden) {
                saveClassroomButton.textContent =
                    editingClassroomId !== null
                        ? "Update Classroom"
                        : "Save Classroom";
            }
        }
    });

    // Delete classroom.
    async function deleteClassroom(room) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${room.name}"?`
        );

        if (!confirmed) return;

        showClassroomsMessage("Deleting classroom...");

        try {
            const response = await fetch(
                `/api/classrooms/${room.id}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            await loadClassrooms();

            showClassroomsMessage(
                "Classroom deleted successfully.",
                "success"
            );

        } catch (error) {
            showClassroomsMessage(
                error.message || "Unable to delete classroom.",
                "error"
            );
        }
    }

    // ==============================
    // KEYBOARD ACCESSIBILITY
    // ==============================

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;

        if (!classroomOverlay.hidden) {
            hideClassroomForm();
        } else if (!teacherOverlay.hidden) {
            hideTeacherForm();
        } else if (!subjectOverlay.hidden) {
            hideSubjectForm();
        } else if (!settingsOverlay.hidden) {
            hideSettings();
        }
    });

});
