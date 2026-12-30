document.addEventListener("DOMContentLoaded", () => {
    // =====================================
    // COMMON ELEMENTS & STATE
    // =====================================

    const $ = (id) => document.getElementById(id);

    const navigationLinks = document.querySelectorAll(
        ".navigation .nav-link[data-page]"
    );

    const pages = {
        dashboard: $("dashboard-page"),
        subjects: $("subjects-page"),
        teachers: $("teachers-page"),
        classrooms: $("classrooms-page"),
        timetable: $("timetable-page"),
    };

    const breadcrumb = $("breadcrumb");

    const pageNames = {
        dashboard: "Workspace / Dashboard",
        subjects: "Workspace / Subjects",
        teachers: "Workspace / Teachers",
        classrooms: "Workspace / Classrooms",
        timetable: "Workspace / Timetable",
    };

    let subjects = [];
    let teachers = [];
    let classrooms = [];
    let lectures = [];

    let editingSubjectId = null;
    let editingTeacherId = null;
    let editingClassroomId = null;
    let editingLectureId = null;

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
    ];

    async function getErrorMessage(response) {
        try {
            const data = await response.json();

            if (typeof data.detail === "string") {
                return data.detail;
            }

            if (Array.isArray(data.detail)) {
                return data.detail.map((item) => item.msg).join(", ");
            }

            return data.error?.message || "Something went wrong.";
        } catch {
            return "Something went wrong. Please try again.";
        }
    }

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        if (response.status === 204) {
            return null;
        }

        return response.json();
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    function showMessage(element, message, type = "") {
        element.textContent = message;
        element.className = "subjects-message";

        if (type) element.classList.add(type);
    }

    function setFormMessage(element, message, type = "") {
        element.textContent = message;
        element.className = type;
    }

    function createButton(text, callback, className = "") {
        const button = createElement("button", className, text);
        button.type = "button";
        button.addEventListener("click", callback);
        return button;
    }

    function createActions(editCallback, deleteCallback) {
        const actions = createElement("div", "subject-actions");

        actions.append(
            createButton("Edit", editCallback),
            createButton("Delete", deleteCallback, "delete-subject")
        );

        return actions;
    }

    // =====================================
    // DATE, THEME AND PERSONALIZATION
    // =====================================

    const themeToggle = $("theme-toggle");
    const currentDate = $("current-date");
    const settingsLink = $("settings-link");
    const settingsOverlay = $("settings-overlay");
    const settingsForm = $("settings-form");
    const closeSettings = $("close-settings");
    const cancelSettings = $("cancel-settings");
    const nameInput = $("name-input");
    const themeSelect = $("theme-select");
    const settingsMessage = $("settings-message");

    const studentName = $("student-name");
    const studentGreeting = $("student-greeting");
    const userAvatar = $("user-avatar");

    function updateDate() {
        currentDate.textContent = new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).toUpperCase();
    }

    function applyTheme(theme) {
        const selected = theme === "light" ? "light" : "dark";

        document.body.classList.toggle(
            "light-theme",
            selected === "light"
        );

        themeToggle.innerHTML = selected === "light"
            ? "☾ <span>Dark Mode</span>"
            : "☼ <span>Light Mode</span>";

        themeSelect.value = selected;
    }

    function applyName(name) {
        const safeName = name.trim() || "Student";

        studentName.textContent = safeName;
        studentGreeting.textContent = safeName;
        userAvatar.textContent = safeName.charAt(0).toUpperCase();
    }

    applyTheme(localStorage.getItem("chronexa-theme") || "dark");
    applyName(localStorage.getItem("chronexa-name") || "Student");
    updateDate();

    themeToggle.addEventListener("click", () => {
        const next = document.body.classList.contains("light-theme")
            ? "dark"
            : "light";

        localStorage.setItem("chronexa-theme", next);
        applyTheme(next);
    });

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
        if (event.target === settingsOverlay) hideSettings();
    });

    settingsForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();

        if (!name) {
            settingsMessage.textContent = "Please enter your display name.";
            nameInput.focus();
            return;
        }

        localStorage.setItem("chronexa-name", name);
        localStorage.setItem("chronexa-theme", themeSelect.value);

        applyName(name);
        applyTheme(themeSelect.value);

        settingsMessage.textContent = "Settings saved successfully.";
        setTimeout(hideSettings, 700);
    });

    // =====================================
    // PAGE NAVIGATION
    // =====================================

    function showPage(page) {
        Object.entries(pages).forEach(([name, element]) => {
            element.hidden = name !== page;
        });

        navigationLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.page === page);
        });

        breadcrumb.textContent = pageNames[page] || "Workspace";

        if (page === "subjects") loadSubjects();
        if (page === "teachers") loadTeachers();
        if (page === "classrooms") loadClassrooms();
        if (page === "timetable") loadTimetable();
    }

    navigationLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    // =====================================
    // SUBJECT MANAGEMENT
    // =====================================

    const subjectsList = $("subjects-list");
    const subjectsMessage = $("subjects-message");
    const subjectCount = $("subject-count");
    const semesterFilter = $("semester-filter");

    const subjectOverlay = $("subject-overlay");
    const subjectForm = $("subject-form");
    const subjectModalTitle = $("subject-modal-title");
    const subjectNameInput = $("subject-name");
    const subjectCodeInput = $("subject-code");
    const subjectSemesterInput = $("subject-semester");
    const subjectCreditsInput = $("subject-credits");
    const subjectDescriptionInput = $("subject-description");
    const subjectFormMessage = $("subject-form-message");
    const saveSubjectButton = $("save-subject-button");

    function renderSubjects() {
        subjectsList.innerHTML = "";

        const filtered = subjects.filter((subject) =>
            semesterFilter.value === "all" ||
            String(subject.semester) === semesterFilter.value
        );

        if (!filtered.length) {
            const empty = createElement("div", "subjects-empty");
            empty.append(
                createElement(
                    "h3",
                    "",
                    subjects.length ? "No subjects in this semester" : "No subjects added yet"
                ),
                createElement(
                    "p",
                    "",
                    subjects.length
                        ? "Try selecting another semester."
                        : "Add your first subject to get started."
                )
            );
            subjectsList.appendChild(empty);
            return;
        }

        filtered.forEach((subject) => {
            const card = createElement("article", "subject-card");
            const header = createElement("div", "subject-card-header");
            const details = document.createElement("div");

            details.append(
                createElement("h3", "", subject.name),
                createElement("p", "subject-code", subject.code || "No subject code")
            );

            header.append(
                details,
                createElement("span", "subject-semester", `Semester ${subject.semester}`)
            );

            const description = createElement(
                "p",
                "subject-description",
                subject.description || "No description provided."
            );

            const footer = createElement("div", "subject-card-footer");

            footer.append(
                createElement(
                    "span",
                    "subject-credits",
                    subject.credits ? `${subject.credits} Credits` : "Credits not specified"
                ),
                createActions(
                    () => openSubjectForm(subject),
                    () => deleteSubject(subject)
                )
            );

            card.append(header, description, footer);
            subjectsList.appendChild(card);
        });
    }

    async function loadSubjects() {
        subjectsList.innerHTML = "";
        showMessage(subjectsMessage, "Loading subjects...");

        try {
            subjects = await apiRequest("/api/subjects/");
            subjectCount.textContent = `Your Subjects (${subjects.length})`;
            showMessage(subjectsMessage, "");
            renderSubjects();
        } catch (error) {
            showMessage(subjectsMessage, error.message, "error");
        }
    }

    function openSubjectForm(subject = null) {
        subjectForm.reset();
        setFormMessage(subjectFormMessage, "");

        editingSubjectId = subject?.id ?? null;

        subjectModalTitle.textContent = subject ? "Edit Subject" : "Add Subject";
        saveSubjectButton.textContent = subject ? "Update Subject" : "Save Subject";

        if (subject) {
            subjectNameInput.value = subject.name;
            subjectCodeInput.value = subject.code || "";
            subjectSemesterInput.value = String(subject.semester);
            subjectCreditsInput.value = subject.credits ?? "";
            subjectDescriptionInput.value = subject.description || "";
        }

        subjectOverlay.hidden = false;
        subjectNameInput.focus();
    }

    function hideSubjectForm() {
        subjectOverlay.hidden = true;
        subjectForm.reset();
        editingSubjectId = null;
        saveSubjectButton.disabled = false;
        saveSubjectButton.textContent = "Save Subject";
        setFormMessage(subjectFormMessage, "");
    }

    $("add-subject-button").addEventListener("click", () => openSubjectForm());
    $("close-subject-modal").addEventListener("click", hideSubjectForm);
    $("cancel-subject").addEventListener("click", hideSubjectForm);

    subjectOverlay.addEventListener("click", (event) => {
        if (event.target === subjectOverlay) hideSubjectForm();
    });

    semesterFilter.addEventListener("change", renderSubjects);

    subjectForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = subjectNameInput.value.trim();
        const semester = Number(subjectSemesterInput.value);
        const creditsValue = subjectCreditsInput.value.trim();
        const credits = creditsValue ? Number(creditsValue) : null;

        if (name.length < 2 || !semester) {
            setFormMessage(subjectFormMessage, "Please enter valid subject details.", "error");
            return;
        }

        if (credits !== null && (!Number.isInteger(credits) || credits < 1)) {
            setFormMessage(subjectFormMessage, "Credits must be a positive whole number.", "error");
            return;
        }

        const payload = {
            name,
            code: subjectCodeInput.value.trim() || null,
            semester,
            credits,
            description: subjectDescriptionInput.value.trim() || null,
        };

        const id = editingSubjectId;
        const editing = id !== null;

        saveSubjectButton.disabled = true;
        saveSubjectButton.textContent = editing ? "Updating..." : "Saving...";

        try {
            await apiRequest(
                editing ? `/api/subjects/${id}` : "/api/subjects/",
                {
                    method: editing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            hideSubjectForm();
            await loadSubjects();
            showMessage(subjectsMessage, editing ? "Subject updated successfully." : "Subject added successfully.", "success");
        } catch (error) {
            setFormMessage(subjectFormMessage, error.message, "error");
        } finally {
            saveSubjectButton.disabled = false;
        }
    });

    async function deleteSubject(subject) {
        if (!confirm(`Are you sure you want to delete "${subject.name}"?`)) return;

        try {
            await apiRequest(`/api/subjects/${subject.id}`, { method: "DELETE" });
            await loadSubjects();
            showMessage(subjectsMessage, "Subject deleted successfully.", "success");
        } catch (error) {
            showMessage(subjectsMessage, error.message, "error");
        }
    }

    // =====================================
    // TEACHER MANAGEMENT
    // =====================================

    const teachersList = $("teachers-list");
    const teachersMessage = $("teachers-message");
    const teacherCount = $("teacher-count");
    const teacherSearch = $("teacher-search");

    const teacherOverlay = $("teacher-overlay");
    const teacherForm = $("teacher-form");
    const teacherModalTitle = $("teacher-modal-title");
    const teacherNameInput = $("teacher-name");
    const teacherDepartmentInput = $("teacher-department");
    const teacherDesignationInput = $("teacher-designation");
    const teacherEmailInput = $("teacher-email");
    const teacherPhoneInput = $("teacher-phone");
    const teacherDescriptionInput = $("teacher-description");
    const teacherFormMessage = $("teacher-form-message");
    const saveTeacherButton = $("save-teacher-button");

    function renderTeachers() {
        teachersList.innerHTML = "";

        const term = teacherSearch.value.trim().toLowerCase();

        const filtered = teachers.filter((teacher) => {
            const text = [
                teacher.name,
                teacher.department,
                teacher.designation,
                teacher.email,
                teacher.phone,
            ].join(" ").toLowerCase();

            return text.includes(term);
        });

        if (!filtered.length) {
            const empty = createElement("div", "subjects-empty");
            empty.append(
                createElement("h3", "", teachers.length ? "No matching teachers found" : "No teachers added yet"),
                createElement("p", "", "Add or search your college teachers.")
            );
            teachersList.appendChild(empty);
            return;
        }

        filtered.forEach((teacher) => {
            const card = createElement("article", "subject-card");
            const header = createElement("div", "subject-card-header");
            const details = document.createElement("div");

            details.append(
                createElement("h3", "", teacher.name),
                createElement("p", "teacher-department", teacher.department || "Department not specified")
            );

            header.append(
                details,
                createElement("span", "subject-semester", teacher.designation || "Teacher")
            );

            const contact = createElement("div", "teacher-details");
            contact.append(
                createElement("span", "", `Email: ${teacher.email || "Not provided"}`),
                createElement("span", "", `Phone: ${teacher.phone || "Not provided"}`)
            );

            const description = createElement(
                "p",
                "teacher-description",
                teacher.description || "No description provided."
            );

            const footer = createElement("div", "subject-card-footer");
            footer.append(
                createElement("span", "subject-credits", "Teacher Information"),
                createActions(
                    () => openTeacherForm(teacher),
                    () => deleteTeacher(teacher)
                )
            );

            card.append(header, contact, description, footer);
            teachersList.appendChild(card);
        });
    }

    async function loadTeachers() {
        teachersList.innerHTML = "";
        showMessage(teachersMessage, "Loading teachers...");

        try {
            teachers = await apiRequest("/api/teachers/");
            teacherCount.textContent = `Your Teachers (${teachers.length})`;
            showMessage(teachersMessage, "");
            renderTeachers();
        } catch (error) {
            showMessage(teachersMessage, error.message, "error");
        }
    }

    function openTeacherForm(teacher = null) {
        teacherForm.reset();
        setFormMessage(teacherFormMessage, "");
        editingTeacherId = teacher?.id ?? null;

        teacherModalTitle.textContent = teacher ? "Edit Teacher" : "Add Teacher";
        saveTeacherButton.textContent = teacher ? "Update Teacher" : "Save Teacher";

        if (teacher) {
            teacherNameInput.value = teacher.name;
            teacherDepartmentInput.value = teacher.department || "";
            teacherDesignationInput.value = teacher.designation || "";
            teacherEmailInput.value = teacher.email || "";
            teacherPhoneInput.value = teacher.phone || "";
            teacherDescriptionInput.value = teacher.description || "";
        }

        teacherOverlay.hidden = false;
        teacherNameInput.focus();
    }

    function hideTeacherForm() {
        teacherOverlay.hidden = true;
        teacherForm.reset();
        editingTeacherId = null;
        saveTeacherButton.disabled = false;
        saveTeacherButton.textContent = "Save Teacher";
        setFormMessage(teacherFormMessage, "");
    }

    $("add-teacher-button").addEventListener("click", () => openTeacherForm());
    $("close-teacher-modal").addEventListener("click", hideTeacherForm);
    $("cancel-teacher").addEventListener("click", hideTeacherForm);
    teacherSearch.addEventListener("input", renderTeachers);

    teacherOverlay.addEventListener("click", (event) => {
        if (event.target === teacherOverlay) hideTeacherForm();
    });

    teacherForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = teacherNameInput.value.trim();

        if (name.length < 2) {
            setFormMessage(teacherFormMessage, "Teacher name must contain at least 2 characters.", "error");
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

        const id = editingTeacherId;
        const editing = id !== null;

        saveTeacherButton.disabled = true;

        try {
            await apiRequest(
                editing ? `/api/teachers/${id}` : "/api/teachers/",
                {
                    method: editing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            hideTeacherForm();
            await loadTeachers();
            showMessage(teachersMessage, editing ? "Teacher updated successfully." : "Teacher added successfully.", "success");
        } catch (error) {
            setFormMessage(teacherFormMessage, error.message, "error");
        } finally {
            saveTeacherButton.disabled = false;
        }
    });

    async function deleteTeacher(teacher) {
        if (!confirm(`Are you sure you want to delete "${teacher.name}"?`)) return;

        try {
            await apiRequest(`/api/teachers/${teacher.id}`, { method: "DELETE" });
            await loadTeachers();
            showMessage(teachersMessage, "Teacher deleted successfully.", "success");
        } catch (error) {
            showMessage(teachersMessage, error.message, "error");
        }
    }

    // =====================================
    // CLASSROOM MANAGEMENT
    // =====================================

    const classroomsList = $("classrooms-list");
    const classroomsMessage = $("classrooms-message");
    const classroomCount = $("classroom-count");
    const classroomSearch = $("classroom-search");

    const classroomOverlay = $("classroom-overlay");
    const classroomForm = $("classroom-form");
    const classroomModalTitle = $("classroom-modal-title");
    const classroomNameInput = $("classroom-name");
    const classroomBuildingInput = $("classroom-building");
    const classroomFloorInput = $("classroom-floor");
    const classroomCapacityInput = $("classroom-capacity");
    const classroomRoomTypeInput = $("classroom-room-type");
    const classroomDescriptionInput = $("classroom-description");
    const classroomFormMessage = $("classroom-form-message");
    const saveClassroomButton = $("save-classroom-button");

    function roomTypeLabel(type) {
        return {
            classroom: "Classroom",
            lab: "Laboratory",
            lecture_hall: "Lecture Hall",
        }[type] || "Other";
    }

    function renderClassrooms() {
        classroomsList.innerHTML = "";

        const term = classroomSearch.value.trim().toLowerCase();

        const filtered = classrooms.filter((room) => {
            return [
                room.name,
                room.building,
                room.room_type,
                room.description,
                room.floor,
                room.capacity,
            ].join(" ").toLowerCase().includes(term);
        });

        if (!filtered.length) {
            const empty = createElement("div", "subjects-empty");
            empty.append(
                createElement("h3", "", classrooms.length ? "No matching classrooms found" : "No classrooms added yet"),
                createElement("p", "", "Add a classroom, laboratory or lecture hall.")
            );
            classroomsList.appendChild(empty);
            return;
        }

        filtered.forEach((room) => {
            const card = createElement("article", "subject-card classroom-card");
            const header = createElement("div", "subject-card-header");
            const details = document.createElement("div");

            details.append(
                createElement("h3", "", room.name),
                createElement("p", "subject-code", room.building || "Building not specified")
            );

            header.append(
                details,
                createElement("span", "subject-semester", roomTypeLabel(room.room_type))
            );

            const roomDetails = createElement("div", "classroom-details");
            roomDetails.append(
                createElement("span", "", `Capacity: ${room.capacity} people`),
                createElement("span", "", room.floor !== null && room.floor !== undefined ? `Floor: ${room.floor}` : "Floor: Not specified")
            );

            const description = createElement(
                "p",
                "subject-description",
                room.description || "No description provided."
            );

            const footer = createElement("div", "subject-card-footer");
            footer.append(
                createElement("span", "subject-credits", "Room Information"),
                createActions(
                    () => openClassroomForm(room),
                    () => deleteClassroom(room)
                )
            );

            card.append(header, roomDetails, description, footer);
            classroomsList.appendChild(card);
        });
    }

    async function loadClassrooms() {
        classroomsList.innerHTML = "";
        showMessage(classroomsMessage, "Loading classrooms...");

        try {
            classrooms = await apiRequest("/api/classrooms/");
            classroomCount.textContent = `Your Classrooms (${classrooms.length})`;
            showMessage(classroomsMessage, "");
            renderClassrooms();
        } catch (error) {
            showMessage(classroomsMessage, error.message, "error");
        }
    }

    function openClassroomForm(room = null) {
        classroomForm.reset();
        setFormMessage($("classroom-form-message"), "");
        editingClassroomId = room?.id ?? null;

        classroomModalTitle.textContent = room ? "Edit Classroom" : "Add Classroom";
        saveClassroomButton.textContent = room ? "Update Classroom" : "Save Classroom";

        if (room) {
            classroomNameInput.value = room.name;
            classroomBuildingInput.value = room.building || "";
            classroomFloorInput.value = room.floor ?? "";
            classroomCapacityInput.value = room.capacity;
            classroomRoomTypeInput.value = room.room_type;
            classroomDescriptionInput.value = room.description || "";
        }

        classroomOverlay.hidden = false;
        classroomNameInput.focus();
    }

    function hideClassroomForm() {
        classroomOverlay.hidden = true;
        classroomForm.reset();
        editingClassroomId = null;
        saveClassroomButton.disabled = false;
        saveClassroomButton.textContent = "Save Classroom";
        setFormMessage(classroomFormMessage, "");
    }

    $("add-classroom-button").addEventListener("click", () => openClassroomForm());
    $("close-classroom-modal").addEventListener("click", hideClassroomForm);
    $("cancel-classroom").addEventListener("click", hideClassroomForm);
    classroomSearch.addEventListener("input", renderClassrooms);

    classroomOverlay.addEventListener("click", (event) => {
        if (event.target === classroomOverlay) hideClassroomForm();
    });

    classroomForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = classroomNameInput.value.trim();
        const capacityValue = classroomCapacityInput.value.trim();
        const floorValue = classroomFloorInput.value.trim();
        const capacity = Number(capacityValue);
        const floor = floorValue === "" ? null : Number(floorValue);

        if (name.length < 2 || !capacityValue || !Number.isInteger(capacity) || capacity < 1) {
            setFormMessage(classroomFormMessage, "Please enter a valid room name and capacity.", "error");
            return;
        }

        if (floor !== null && (!Number.isInteger(floor) || floor < 0)) {
            setFormMessage(classroomFormMessage, "Floor must be zero or a positive whole number.", "error");
            return;
        }

        const payload = {
            name,
            building: classroomBuildingInput.value.trim() || null,
            floor,
            capacity,
            room_type: classroomRoomTypeInput.value,
            description: classroomDescriptionInput.value.trim() || null,
        };

        const id = editingClassroomId;
        const editing = id !== null;

        saveClassroomButton.disabled = true;

        try {
            await apiRequest(
                editing ? `/api/classrooms/${id}` : "/api/classrooms/",
                {
                    method: editing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            hideClassroomForm();
            await loadClassrooms();
            showMessage(classroomsMessage, editing ? "Classroom updated successfully." : "Classroom added successfully.", "success");
        } catch (error) {
            setFormMessage(classroomFormMessage, error.message, "error");
        } finally {
            saveClassroomButton.disabled = false;
        }
    });

    async function deleteClassroom(room) {
        if (!confirm(`Are you sure you want to delete "${room.name}"?`)) return;

        try {
            await apiRequest(`/api/classrooms/${room.id}`, { method: "DELETE" });
            await loadClassrooms();
            showMessage(classroomsMessage, "Classroom deleted successfully.", "success");
        } catch (error) {
            showMessage(classroomsMessage, error.message, "error");
        }
    }

    // =====================================
    // TIMETABLE MANAGEMENT
    // =====================================

    const timetableList = $("timetable-list");
    const timetableMessage = $("timetable-message");
    const lectureCount = $("lecture-count");

    const lectureOverlay = $("lecture-overlay");
    const lectureForm = $("lecture-form");
    const lectureModalTitle = $("lecture-modal-title");

    const lectureSubjectInput = $("lecture-subject");
    const lectureTeacherInput = $("lecture-teacher");
    const lectureClassroomInput = $("lecture-classroom");
    const lectureDayInput = $("lecture-day");
    const lectureStartInput = $("lecture-start-time");
    const lectureEndInput = $("lecture-end-time");
    const lectureTypeInput = $("lecture-type");
    const lectureDescriptionInput = $("lecture-description");

    const lectureFormMessage = $("lecture-form-message");
    const saveLectureButton = $("save-lecture-button");

    function formatTime(value) {
        if (!value) return "";

        const parts = value.slice(0, 5).split(":");
        const hour = Number(parts[0]);
        const minute = parts[1];

        const suffix = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;

        return `${displayHour}:${minute} ${suffix}`;
    }

    function getLectureSubject(lecture) {
        return subjects.find((item) => item.id === lecture.subject_id);
    }

    function getLectureTeacher(lecture) {
        return teachers.find((item) => item.id === lecture.teacher_id);
    }

    function getLectureClassroom(lecture) {
        return classrooms.find((item) => item.id === lecture.classroom_id);
    }

    function renderTimetable() {
        timetableList.innerHTML = "";

        if (!lectures.length) {
            const empty = createElement("div", "timetable-empty");
            empty.append(
                createElement("h3", "", "Your timetable is empty"),
                createElement("p", "", "Add your first lecture to start building your weekly schedule.")
            );
            timetableList.appendChild(empty);
            return;
        }

        days.forEach((day) => {
            const dayLectures = lectures
                .filter((lecture) => lecture.day_of_week === day)
                .sort((a, b) => a.start_time.localeCompare(b.start_time));

            if (!dayLectures.length) return;

            const dayCard = createElement("article", "timetable-day");
            const header = createElement("div", "timetable-day-header");

            header.append(
                createElement("h3", "", day),
                createElement("span", "", `${dayLectures.length} lecture(s)`)
            );

            dayCard.appendChild(header);

            dayLectures.forEach((lecture) => {
                const subject = getLectureSubject(lecture);
                const teacher = getLectureTeacher(lecture);
                const classroom = getLectureClassroom(lecture);

                const card = createElement("div", "lecture-card");
                const top = createElement("div", "lecture-card-top");

                const titleArea = document.createElement("div");

                titleArea.append(
                    createElement("h4", "", subject?.name || `Subject #${lecture.subject_id}`),
                    createElement(
                        "p",
                        "lecture-time",
                        `${formatTime(lecture.start_time)} – ${formatTime(lecture.end_time)}`
                    )
                );

                const typeLabels = {
                    lecture: "Lecture",
                    lab: "Laboratory",
                    tutorial: "Tutorial",
                };

                top.append(
                    titleArea,
                    createElement("span", "lecture-type", typeLabels[lecture.lecture_type] || lecture.lecture_type)
                );

                const meta = createElement("div", "lecture-meta");

                meta.append(
                    createElement("span", "", `Teacher: ${teacher?.name || `#${lecture.teacher_id}`}`),
                    createElement("span", "", `Room: ${classroom?.name || `#${lecture.classroom_id}`}`)
                );

                card.append(top, meta);

                if (lecture.description) {
                    card.appendChild(
                        createElement("p", "lecture-description", lecture.description)
                    );
                }

                card.appendChild(
                    createActions(
                        () => openLectureForm(lecture),
                        () => deleteLecture(lecture)
                    )
                );

                dayCard.appendChild(card);
            });

            timetableList.appendChild(dayCard);
        });
    }

    async function loadTimetable() {
        timetableList.innerHTML = "";
        showMessage(timetableMessage, "Loading timetable...");
        lectureCount.textContent = "Your Lectures";

        try {
            // Load the related records so lecture names can be displayed.
            const results = await Promise.all([
                apiRequest("/api/lectures/"),
                apiRequest("/api/subjects/"),
                apiRequest("/api/teachers/"),
                apiRequest("/api/classrooms/"),
            ]);

            lectures = results[0];
            subjects = results[1];
            teachers = results[2];
            classrooms = results[3];

            lectureCount.textContent = `Your Lectures (${lectures.length})`;

            showMessage(timetableMessage, "");
            renderTimetable();
        } catch (error) {
            showMessage(timetableMessage, error.message, "error");
        }
    }

    function populateLectureSelects() {
        lectureSubjectInput.innerHTML = '<option value="">Select subject</option>';
        lectureTeacherInput.innerHTML = '<option value="">Select teacher</option>';
        lectureClassroomInput.innerHTML = '<option value="">Select classroom</option>';

        subjects.forEach((subject) => {
            const option = document.createElement("option");
            option.value = subject.id;
            option.textContent = `${subject.name} (Semester ${subject.semester})`;
            lectureSubjectInput.appendChild(option);
        });

        teachers.forEach((teacher) => {
            const option = document.createElement("option");
            option.value = teacher.id;
            option.textContent = teacher.name;
            lectureTeacherInput.appendChild(option);
        });

        classrooms.forEach((room) => {
            const option = document.createElement("option");
            option.value = room.id;
            option.textContent = `${room.name} (${roomTypeLabel(room.room_type)})`;
            lectureClassroomInput.appendChild(option);
        });
    }

    async function openLectureForm(lecture = null) {
        lectureForm.reset();
        setFormMessage(lectureFormMessage, "");

        editingLectureId = lecture?.id ?? null;

        try {
            const results = await Promise.all([
                apiRequest("/api/subjects/"),
                apiRequest("/api/teachers/"),
                apiRequest("/api/classrooms/"),
            ]);

            subjects = results[0];
            teachers = results[1];
            classrooms = results[2];

            populateLectureSelects();

            lectureModalTitle.textContent = lecture ? "Edit Lecture" : "Add Lecture";
            saveLectureButton.textContent = lecture ? "Update Lecture" : "Save Lecture";

            if (lecture) {
                lectureSubjectInput.value = String(lecture.subject_id);
                lectureTeacherInput.value = String(lecture.teacher_id);
                lectureClassroomInput.value = String(lecture.classroom_id);
                lectureDayInput.value = lecture.day_of_week;
                lectureStartInput.value = lecture.start_time.slice(0, 5);
                lectureEndInput.value = lecture.end_time.slice(0, 5);
                lectureTypeInput.value = lecture.lecture_type;
                lectureDescriptionInput.value = lecture.description || "";
            }

            lectureOverlay.hidden = false;
            lectureSubjectInput.focus();

        } catch (error) {
            showMessage(timetableMessage, error.message, "error");
        }
    }

    function hideLectureForm() {
        lectureOverlay.hidden = true;
        lectureForm.reset();
        editingLectureId = null;
        saveLectureButton.disabled = false;
        saveLectureButton.textContent = "Save Lecture";
        setFormMessage(lectureFormMessage, "");
    }

    $("add-lecture-button").addEventListener("click", () => {
        openLectureForm();
    });

    $("close-lecture-modal").addEventListener("click", hideLectureForm);
    $("cancel-lecture").addEventListener("click", hideLectureForm);

    $("refresh-timetable").addEventListener("click", loadTimetable);

    lectureOverlay.addEventListener("click", (event) => {
        if (event.target === lectureOverlay) hideLectureForm();
    });

    lectureForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const startTime = lectureStartInput.value;
        const endTime = lectureEndInput.value;

        if (endTime <= startTime) {
            setFormMessage(
                lectureFormMessage,
                "Lecture end time must be after start time.",
                "error"
            );
            lectureEndInput.focus();
            return;
        }

        const payload = {
            subject_id: Number(lectureSubjectInput.value),
            teacher_id: Number(lectureTeacherInput.value),
            classroom_id: Number(lectureClassroomInput.value),
            day_of_week: lectureDayInput.value,
            start_time: startTime,
            end_time: endTime,
            lecture_type: lectureTypeInput.value,
            description: lectureDescriptionInput.value.trim() || null,
        };

        if (
            !payload.subject_id ||
            !payload.teacher_id ||
            !payload.classroom_id
        ) {
            setFormMessage(
                lectureFormMessage,
                "Please select a subject, teacher and classroom.",
                "error"
            );
            return;
        }

        const id = editingLectureId;
        const editing = id !== null;

        saveLectureButton.disabled = true;
        saveLectureButton.textContent = editing ? "Updating..." : "Saving...";

        try {
            await apiRequest(
                editing ? `/api/lectures/${id}` : "/api/lectures/",
                {
                    method: editing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            hideLectureForm();
            await loadTimetable();

            showMessage(
                timetableMessage,
                editing
                    ? "Lecture updated successfully."
                    : "Lecture added successfully.",
                "success"
            );

        } catch (error) {
            setFormMessage(lectureFormMessage, error.message, "error");
        } finally {
            saveLectureButton.disabled = false;
        }
    });

    async function deleteLecture(lecture) {
        const subject = getLectureSubject(lecture);
        const name = subject?.name || "this lecture";

        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

        try {
            await apiRequest(`/api/lectures/${lecture.id}`, {
                method: "DELETE",
            });

            await loadTimetable();
            showMessage(timetableMessage, "Lecture deleted successfully.", "success");

        } catch (error) {
            showMessage(timetableMessage, error.message, "error");
        }
    }

    // =====================================
    // KEYBOARD ACCESSIBILITY
    // =====================================

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;

        if (!lectureOverlay.hidden) {
            hideLectureForm();
        } else if (!classroomOverlay.hidden) {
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