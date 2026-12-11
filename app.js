"use strict";

const STUDENTS_KEY = "studentManagement.students";
const DEMO_USER_KEY = "studentManagement.demoUser";

function getStudents() {
    const stored = localStorage.getItem(STUDENTS_KEY);
    if (stored === null) {
        return [];
    }

    const students = JSON.parse(stored);
    if (!Array.isArray(students)) {
        throw new Error("Saved student data is invalid.");
    }
    return students;
}

function saveStudents(students) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}

function showMessage(element, text, type = "") {
    element.textContent = text;
    element.className = `message${type ? ` ${type}` : ""}`;
}

function studentFromForm(form) {
    const rollNo = form.elements.rollNo.value.trim();
    const name = form.elements.name.value.trim();
    const branch = form.elements.branch.value.trim();
    const cgpa = Number(form.elements.cgpa.value);

    if (!rollNo || !name || !branch || form.elements.cgpa.value === "") {
        throw new Error("Please complete all student fields.");
    }
    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
        throw new Error("CGPA must be a number between 0 and 10.");
    }

    return { rollNo, name, branch, cgpa };
}

function initializeAddStudent() {
    const form = document.getElementById("studentForm");
    if (!form) {
        return;
    }

    const message = document.getElementById("formMessage");
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        try {
            const student = studentFromForm(form);
            const students = getStudents();
            if (students.some((item) => item.rollNo === student.rollNo)) {
                throw new Error("That roll number is already in use.");
            }
            students.push(student);
            saveStudents(students);
            form.reset();
            showMessage(message, "Student saved in this browser.", "success");
        } catch (error) {
            showMessage(message, error.message, "error");
        }
    });
}

function makeCell(value) {
    const cell = document.createElement("td");
    cell.textContent = String(value);
    return cell;
}

function renderStudents() {
    const tableBody = document.getElementById("studentRows");
    const message = document.getElementById("tableMessage");
    if (!tableBody) {
        return;
    }

    try {
        const students = getStudents();
        tableBody.replaceChildren();
        if (students.length === 0) {
            const row = document.createElement("tr");
            const cell = makeCell("No students yet. Add a student to get started.");
            cell.colSpan = 5;
            cell.className = "empty-row";
            row.append(cell);
            tableBody.append(row);
            return;
        }

        students.forEach((student) => {
            const row = document.createElement("tr");
            row.append(
                makeCell(student.rollNo),
                makeCell(student.name),
                makeCell(student.branch),
                makeCell(student.cgpa)
            );

            const actions = document.createElement("td");
            actions.className = "actions-cell";

            const editLink = document.createElement("a");
            editLink.className = "button small secondary";
            editLink.href = `editStudent.html?rollNo=${encodeURIComponent(student.rollNo)}`;
            editLink.textContent = "Edit";

            const deleteButton = document.createElement("button");
            deleteButton.className = "button small danger";
            deleteButton.type = "button";
            deleteButton.dataset.rollNo = student.rollNo;
            deleteButton.textContent = "Delete";

            actions.append(editLink, deleteButton);
            row.append(actions);
            tableBody.append(row);
        });
    } catch (error) {
        showMessage(message, error.message, "error");
    }
}

function initializeStudentList() {
    const tableBody = document.getElementById("studentRows");
    if (!tableBody) {
        return;
    }

    tableBody.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-roll-no]");
        if (!button) {
            return;
        }
        if (!window.confirm(`Delete student ${button.dataset.rollNo}?`)) {
            return;
        }

        try {
            const students = getStudents();
            const remaining = students.filter(
                (student) => student.rollNo !== button.dataset.rollNo
            );
            saveStudents(remaining);
            renderStudents();
        } catch (error) {
            showMessage(document.getElementById("tableMessage"), error.message, "error");
        }
    });

    renderStudents();
}

function initializeEditStudent() {
    const form = document.getElementById("editForm");
    if (!form) {
        return;
    }

    const message = document.getElementById("formMessage");
    const rollNo = new URLSearchParams(window.location.search).get("rollNo");
    if (!rollNo) {
        showMessage(message, "No roll number was provided. Choose a student from the list.", "error");
        form.querySelector("button[type=submit]").disabled = true;
        return;
    }

    try {
        const student = getStudents().find((item) => item.rollNo === rollNo);
        if (!student) {
            showMessage(message, "Student not found. The record may have been deleted.", "error");
            form.querySelector("button[type=submit]").disabled = true;
            return;
        }

        form.elements.rollNo.value = student.rollNo;
        form.elements.name.value = student.name;
        form.elements.branch.value = student.branch;
        form.elements.cgpa.value = student.cgpa;
    } catch (error) {
        showMessage(message, error.message, "error");
        form.querySelector("button[type=submit]").disabled = true;
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        try {
            const updatedStudent = studentFromForm(form);
            updatedStudent.rollNo = rollNo;
            const students = getStudents();
            const index = students.findIndex((item) => item.rollNo === rollNo);
            if (index === -1) {
                throw new Error("Student not found. The record may have been deleted.");
            }
            students[index] = updatedStudent;
            saveStudents(students);
            window.location.href = "viewStudents.html";
        } catch (error) {
            showMessage(message, error.message, "error");
        }
    });
}

function getDemoUser() {
    const stored = localStorage.getItem(DEMO_USER_KEY);
    return stored === null ? null : JSON.parse(stored);
}

function initializeDashboard() {
    const welcome = document.getElementById("welcomeMessage");
    if (!welcome) {
        return;
    }

    try {
        const user = getDemoUser();
        welcome.textContent = user ? `Welcome, ${user.name}` : "Welcome to the student manager demo";
        document.getElementById("studentCount").textContent = String(getStudents().length);
    } catch (error) {
        showMessage(document.getElementById("dashboardMessage"), error.message, "error");
    }
}

function initializeDemoProfile() {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const email = loginForm.elements.email.value.trim();
            if (!email) {
                return;
            }

            try {
                const existing = getDemoUser();
                const name = existing && existing.email.toLowerCase() === email.toLowerCase()
                    ? existing.name
                    : email.split("@")[0];
                localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ name, email }));
                window.location.href = "dashboard.html";
            } catch (error) {
                showMessage(document.getElementById("formMessage"), error.message, "error");
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const name = registerForm.elements.name.value.trim();
            const email = registerForm.elements.email.value.trim();
            if (!name || !email) {
                return;
            }

            try {
                localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ name, email }));
                window.location.href = "dashboard.html";
            } catch (error) {
                showMessage(document.getElementById("formMessage"), error.message, "error");
            }
        });
    }
}

function initializeLogout() {
    const logoutLink = document.getElementById("logoutLink");
    if (!logoutLink) {
        return;
    }

    logoutLink.addEventListener("click", (event) => {
        event.preventDefault();
        localStorage.removeItem(DEMO_USER_KEY);
        window.location.href = "login.html";
    });
}

initializeAddStudent();
initializeStudentList();
initializeEditStudent();
initializeDashboard();
initializeDemoProfile();
initializeLogout();
