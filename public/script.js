
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const loginPage = document.getElementById("loginPage");
const appPage = document.getElementById("appPage");

const loginSection = document.getElementById("loginSection");
const signupSection = document.getElementById("signupSection");

const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");

const signupForm = document.getElementById("signupForm");
const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const signupError = document.getElementById("signupError");

const showSignupButton = document.getElementById("showSignupButton");
const showLoginButton = document.getElementById("showLoginButton");

const loginButton = document.getElementById("loginButton");
const signupButton = document.getElementById("signupButton");

const logoutButton = document.getElementById("logoutButton");

const noteForm = document.getElementById("noteForm");
const courseInput = document.getElementById("course");
const topicInput = document.getElementById("topic");
const contentInput = document.getElementById("content");
const noteIdInput = document.getElementById("noteId");

const notesContainer = document.getElementById("notesContainer");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");

const totalNotes = document.getElementById("totalNotes");
const totalTopics = document.getElementById("totalTopics");

const formTitle = document.getElementById("formTitle");
const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");

const pageHeading = document.getElementById("pageHeading");

let currentUser = null;
let notes = [];


// ==========================================
// 2. COMMUNICATE WITH THE BACKEND API
// ==========================================

// Send requests to the Node.js backend.
// Browser cookies are included to maintain login sessions.

async function apiRequest(url, method = "GET", data = null) {

    const options = {
        method: method,
        credentials: "same-origin",
        headers: {}
    };

    if (data !== null) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}


// ==========================================
// 3. SWITCH BETWEEN LOGIN AND SIGNUP
// ==========================================

showSignupButton.addEventListener("click", function () {

    loginSection.classList.add("hidden");
    signupSection.classList.remove("hidden");

    loginError.textContent = "";
    signupError.textContent = "";

});

showLoginButton.addEventListener("click", function () {

    signupSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    loginError.textContent = "";
    signupError.textContent = "";

});


// ==========================================
// 4. STUDENT LOGIN
// ==========================================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    loginError.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {

        const result = await apiRequest(
            "/api/auth/login",
            "POST",
            {
                email: loginEmail.value.trim().toLowerCase(),
                password: loginPassword.value
            }
        );

        currentUser = result.student || result;

        loginForm.reset();

        await openApplication();

    } catch (error) {

        loginError.textContent = error.message;

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login to Campus-notes";

    }

});


// ==========================================
// 5. STUDENT SIGNUP
// ==========================================

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    signupError.textContent = "";
    signupButton.disabled = true;
    signupButton.textContent = "Creating account...";

    try {

        const result = await apiRequest(
            "/api/auth/register",
            "POST",
            {
                fullName: signupName.value.trim(),
                email: signupEmail.value.trim().toLowerCase(),
                password: signupPassword.value
            }
        );

        // The backend registers the student and starts a session.
        currentUser = result.student || result;

        signupForm.reset();

        alert(result.message || "Account created successfully!");

        await openApplication();

    } catch (error) {

        signupError.textContent = error.message;

    } finally {

        signupButton.disabled = false;
        signupButton.textContent = "Create Account";

    }

});


// ==========================================
// 6. OPEN THE APPLICATION
// ==========================================

async function openApplication() {

    loginPage.classList.add("hidden");
    appPage.classList.remove("hidden");

    const studentName = currentUser.fullName || "Student";

    document.getElementById("studentName").textContent = studentName;
    document.getElementById("headerName").textContent = studentName;
    document.getElementById("welcomeName").textContent = studentName;

    // Retrieve this student's notes from MySQL.
    await loadNotes();

    showPage("dashboardPage");

}


// ==========================================
// 7. LOAD NOTES FROM MYSQL
// ==========================================

async function loadNotes() {

    try {

        const result = await apiRequest("/api/notes");

        // Convert MySQL column names to frontend names.
        notes = result.map(note => ({
            id: String(note.note_id),
            course: note.course,
            topic: note.topic,
            content: note.content,
            updatedAt: new Date(note.updated_at).toLocaleString()
        }));

        updateDashboard();

        if (!notesContainer.classList.contains("hidden")) {
            displayNotes(searchInput.value);
        }

    } catch (error) {

        alert("Could not load your notes: " + error.message);

    }

}


// ==========================================
// 8. STUDENT LOGOUT
// ==========================================

logoutButton.addEventListener("click", async function () {

    const confirmation = confirm("Are you sure you want to log out?");

    if (!confirmation) return;

    try {

        await apiRequest("/api/auth/logout", "POST");

        currentUser = null;
        notes = [];

        appPage.classList.add("hidden");
        loginPage.classList.remove("hidden");

        loginForm.reset();
        signupForm.reset();

        loginSection.classList.remove("hidden");
        signupSection.classList.add("hidden");

        loginError.textContent = "";
        signupError.textContent = "";

        updateDashboard();

    } catch (error) {

        alert("Logout failed: " + error.message);

    }

});


// ==========================================
// 9. PAGE NAVIGATION
// ==========================================

function showPage(pageId) {

    document.querySelectorAll(".content-page").forEach(page => {
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.remove("hidden");

       // Store page titles safely using a Map
    const titles = new Map([
        ["dashboardPage", "Dashboard"],
        ["createPage", "Create Academic Note"],
        ["notesPage", "View Academic Notes"]
    ]);

    // Get the title for the selected page
    const title = titles.get(pageId);

    if (title) {
        pageHeading.textContent = title;
    }
    document.querySelectorAll(".nav-link").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );

    });

    if (pageId === "notesPage") {
        displayNotes(searchInput.value);
    }

    updateDashboard();

}


// Handle sidebar and action buttons.
document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", function () {

        const destination = this.dataset.page;

        if (destination === "createPage") {
            resetForm();
        }

        showPage(destination);

    });

});


// ==========================================
// 10. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {

    totalNotes.textContent = notes.length;

    const uniqueTopics = new Set(
        notes.map(note => note.topic.toLowerCase())
    );

    totalTopics.textContent = uniqueTopics.size;

}


// ==========================================
// 11. CREATE OR UPDATE A NOTE
// ==========================================

noteForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const course = courseInput.value.trim();
    const topic = topicInput.value.trim();
    const content = contentInput.value.trim();

    if (!course || !topic || !content) {
        alert("Please complete all fields.");
        return;
    }

    const noteId = noteIdInput.value;

    const noteData = {
        course: course,
        topic: topic,
        content: content
    };

    saveButton.disabled = true;

    try {

        if (noteId) {

            // Update an existing note in MySQL.
            await apiRequest(
                `/api/notes/${noteId}`,
                "PUT",
                noteData
            );

            alert("Academic note updated successfully!");

        } else {

            // Create a new note in MySQL.
            await apiRequest(
                "/api/notes",
                "POST",
                noteData
            );

            alert("Academic note saved successfully!");

        }

        resetForm();

        await loadNotes();

        showPage("notesPage");

    } catch (error) {

        alert("Could not save the note: " + error.message);

    } finally {

        saveButton.disabled = false;

    }

});


// ==========================================
// 12. DISPLAY NOTES
// ==========================================

function displayNotes(searchTerm = "") {

    notesContainer.innerHTML = "";

    const filteredNotes = notes.filter(note => {

        const searchText =
            `${note.course} ${note.topic} ${note.content}`;

        return searchText.toLowerCase().includes(
            searchTerm.toLowerCase()
        );

    });

    if (filteredNotes.length === 0) {

        emptyMessage.classList.remove("hidden");

    } else {

        emptyMessage.classList.add("hidden");

    }

    filteredNotes.forEach(note => {

        const card = document.createElement("div");
        card.className = "note-card";

        const heading = document.createElement("h3");
        heading.textContent = note.topic;

        const course = document.createElement("p");
        course.className = "note-course";
        course.textContent = "Course: " + note.course;

        const content = document.createElement("p");
        content.className = "note-content";
        content.textContent = note.content;

        const date = document.createElement("p");
        date.className = "note-date";
        date.textContent = "Last updated: " + note.updatedAt;

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editNote(note.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteNote(note.id);
        });

        const actions = document.createElement("div");
        actions.className = "note-actions";

        actions.append(editButton, deleteButton);

        card.append(
            heading,
            course,
            content,
            date,
            actions
        );

        notesContainer.appendChild(card);

    });

}


// ==========================================
// 13. EDIT A NOTE
// ==========================================

function editNote(id) {

    const note = notes.find(note => note.id === id);

    if (!note) return;

    noteIdInput.value = note.id;

    courseInput.value = note.course;
    topicInput.value = note.topic;
    contentInput.value = note.content;

    formTitle.textContent = "Edit Academic Note";
    saveButton.textContent = "Update Note";

    showPage("createPage");

}


// ==========================================
// 14. DELETE A NOTE
// ==========================================

async function deleteNote(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this academic note?"
    );

    if (!confirmation) return;

    try {

        await apiRequest(
            `/api/notes/${id}`,
            "DELETE"
        );

        alert("Note deleted successfully!");

        await loadNotes();

        displayNotes(searchInput.value);

    } catch (error) {

        alert("Could not delete the note: " + error.message);

    }

}


// ==========================================
// 15. RESET NOTE FORM
// ==========================================

function resetForm() {

    noteForm.reset();

    noteIdInput.value = "";

    formTitle.textContent = "Create New Note";

    saveButton.textContent = "Save Note";

}


// Cancel creating or editing a note.
cancelButton.addEventListener("click", function () {

    resetForm();

    showPage("dashboardPage");

});


// ==========================================
// 16. SEARCH NOTES
// ==========================================

searchInput.addEventListener("input", function () {

    displayNotes(this.value);

});


// ==========================================
// 17. CHECK LOGIN SESSION WHEN PAGE LOADS
// ==========================================

async function checkLoginSession() {

    try {

        // Ask the backend whether this student is logged in.
        const result = await apiRequest("/api/auth/me");

        currentUser = result.student || result;

        await openApplication();

    } catch (error) {

        // No valid session: show the login page.
        currentUser = null;
        notes = [];

        loginPage.classList.remove("hidden");
        appPage.classList.add("hidden");

    }

}


// Start by checking the server-side login session.
checkLoginSession();
