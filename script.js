let signup = false;
let currentSubject = "";
let timerInterval = null;
let seconds = 25 * 60;

let data = JSON.parse(localStorage.getItem("studyPlannerData")) || {
    user: null,
    subjects: [],
    tasks: [],
    exams: [],
    notes: {},
    chapters: {}
    library: []
};

data.library = data.library || [];

function saveData() {
    localStorage.setItem("studyPlannerData", JSON.stringify(data));
}

// LOGIN AND REGISTRATION

function toggleForm() {
    signup = !signup;

    document.getElementById("formTitle").innerText =
        signup ? "Student Registration" : "Student Login";

    document.getElementById("studentName").classList.toggle("hidden", !signup);
    document.getElementById("studentName").required = signup;

    document.getElementById("authButton").innerText =
        signup ? "Register" : "Login";

    document.getElementById("toggleText").innerHTML =
        signup
        ? 'Already have an account? <a href="#" onclick="toggleForm()">Login</a>'
        : 'Don\'t have an account? <a href="#" onclick="toggleForm()">Register</a>';
}

document.getElementById("authForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    if(signup) {
        let name = document.getElementById("studentName").value;

        if(data.user) {
            alert("This demo supports one student account. Log in or reset the browser data.");
            return;
        }

        data.user = {
            name: name,
            email: email,
            password: password,
            college: "",
            course: "",
            year: "1st Year",
            semester: "Semester 1"
        };

        saveData();
        alert("Registration successful!");
        openApp();

    } else {
        if(data.user &&
           data.user.email === email &&
           data.user.password === password) {

            openApp();

        } else {
            alert("Invalid login details. Please register first.");
        }
    }
});

// OPEN APPLICATION

function openApp() {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("mainApp").classList.remove("hidden");

    document.getElementById("welcome").innerText =
        "Welcome " + data.user.name + " 👋";

    loadDashboard();
    showPage("dashboard");
}

function logout() {
    pauseTimer();

    document.getElementById("mainApp").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
}

// PAGE NAVIGATION

function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    if(page === "subjects") loadSubjects();
    if(page === "tasks") loadTasks();
    if(page === "calendar") loadExams();
    if(page === "analytics") loadAnalytics();
    if(page === "profile") loadProfile();
    if(page === "dashboard") loadDashboard();
}

// PROFILE

function loadProfile() {
    document.getElementById("profileName").value = data.user.name;
    document.getElementById("college").value = data.user.college;
    document.getElementById("course").value = data.user.course;
    document.getElementById("year").value = data.user.year;
    document.getElementById("semester").value = data.user.semester;
}

function saveProfile() {
    data.user.name = document.getElementById("profileName").value;
    data.user.college = document.getElementById("college").value;
    data.user.course = document.getElementById("course").value;
    data.user.year = document.getElementById("year").value;
    data.user.semester = document.getElementById("semester").value;

    saveData();

    alert("Profile updated successfully!");
    loadDashboard();
}

// SUBJECT MANAGEMENT

function addSubject() {
    let subject = document.getElementById("subjectInput").value.trim();

    if(subject === "") {
        alert("Enter a subject name");
        return;
    }

    if(data.subjects.some(s => s.toLowerCase() === subject.toLowerCase())) {
        alert("Subject already exists");
        return;
    }

    data.subjects.push(subject);

    saveData();
    loadSubjects();

    document.getElementById("subjectInput").value = "";
}

function loadSubjects() {
    let list = document.getElementById("subjectList");

    list.innerHTML = "";

    data.subjects.forEach(subject => {
        let card = document.createElement("div");

        card.className = "subject-card";

        let title = document.createElement("h2");
        title.textContent = subject;

        let open = document.createElement("p");
        open.textContent = "Open subject →";

        card.append(title, open);

        card.onclick = () => openSubject(subject);

        list.appendChild(card);
    });
}

// OPEN SUBJECT MODULES

function openSubject(subject) {
    currentSubject = subject;

    document.getElementById("subjects").classList.add("hidden");
    document.getElementById("subjectDetails").classList.remove("hidden");

    document.getElementById("selectedSubject").innerText = subject;

    loadNotes();
    loadAssignments();
    loadChapters();
    loadSubjectExams();
}

// NOTES

function saveNote() {
    let note = document.getElementById("noteInput").value.trim();

    if(!note) return alert("Write something first");

    if(!data.notes[currentSubject]) {
        data.notes[currentSubject] = [];
    }

    data.notes[currentSubject].push(note);

    saveData();

    document.getElementById("noteInput").value = "";

    loadNotes();
}

function loadNotes() {
    let list = document.getElementById("notesList");

    list.innerHTML = "";

    (data.notes[currentSubject] || []).forEach(note => {
        let item = document.createElement("div");
        item.className = "data-item";
        item.textContent = note;
        list.appendChild(item);
    });
}

// STUDY TIMER

function startTimer() {
    if(timerInterval) return;

    timerInterval = setInterval(() => {
        if(seconds > 0) {
            seconds--;
            updateTimer();
        } else {
            pauseTimer();
            alert("Study session completed! Take a 5-minute break.");
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    pauseTimer();
    seconds = 25 * 60;
    updateTimer();
}

function updateTimer() {
    let minutes = Math.floor(seconds / 60);
    let remaining = seconds % 60;

    document.getElementById("timer").innerText =
        String(minutes).padStart(2, "0") + ":" +
        String(remaining).padStart(2, "0");
}

// ASSIGNMENTS

function addAssignment() {
    let title = document.getElementById("assignmentInput").value.trim();
    let date = document.getElementById("assignmentDate").value;

    if(!title) return alert("Enter assignment name");

    data.tasks.push({
        id: Date.now(),
        title: title,
        subject: currentSubject,
        date: date,
        completed: false
    });

    saveData();

    document.getElementById("assignmentInput").value = "";

    loadAssignments();
    loadDashboard();
}

function loadAssignments() {
    let list = document.getElementById("assignmentList");

    list.innerHTML = "";

    data.tasks.filter(t => t.subject === currentSubject)
    .forEach(task => {
        let item = document.createElement("div");
        item.className = "task-item";

        let text = document.createElement("span");
        text.textContent = task.title + " | " + (task.date || "No deadline");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = () => {
            task.completed = checkbox.checked;
            saveData();
            loadAssignments();
            loadDashboard();
        };

        item.append(text, checkbox);
        list.appendChild(item);
    });
}

// CHAPTER PROGRESS

function addChapter() {
    let chapter = document.getElementById("chapterInput").value.trim();

    if(!chapter) return alert("Enter chapter name");

    if(!data.chapters[currentSubject]) {
        data.chapters[currentSubject] = [];
    }

    data.chapters[currentSubject].push({
        name: chapter,
        completed: false
    });

    saveData();

    document.getElementById("chapterInput").value = "";

    loadChapters();
}

function loadChapters() {
    let list = document.getElementById("chapterList");

    list.innerHTML = "";

    (data.chapters[currentSubject] || []).forEach(chapter => {
        let item = document.createElement("div");
        item.className = "task-item";

        let text = document.createElement("span");
        text.textContent = chapter.name;

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = chapter.completed;

        checkbox.onchange = () => {
            chapter.completed = checkbox.checked;
            saveData();
            loadChapters();
        };

        item.append(text, checkbox);
        list.appendChild(item);
    });
}

// EXAM PREPARATION

function addExam() {
    let title = document.getElementById("examInput").value.trim();
    let date = document.getElementById("examDate").value;
    let notes = document.getElementById("examNotes").value;

    if(!title || !date) {
        alert("Enter exam name and date");
        return;
    }

    data.exams.push({
        title: title,
        date: date,
        subject: currentSubject,
        notes: notes
    });

    saveData();

    loadSubjectExams();
    loadDashboard();
}

function loadSubjectExams() {
    let list = document.getElementById("examList");

    list.innerHTML = "";

    data.exams.filter(e => e.subject === currentSubject)
    .forEach(exam => {
        let item = document.createElement("div");
        item.className = "data-item";
        item.textContent = exam.title + " - " + exam.date;

        list.appendChild(item);
    });
}

function loadExams() {
    let list = document.getElementById("allExams");

    list.innerHTML = "";

    data.exams.forEach(exam => {
        let item = document.createElement("div");
        item.className = "data-item";
        item.textContent =
            exam.subject + " | " + exam.title + " | " + exam.date;

        list.appendChild(item);
    });

    if(data.exams.length === 0) {
        list.textContent = "No exams scheduled yet.";
    }
}

// ALL TASKS

function loadTasks() {
    let list = document.getElementById("allTasks");

    list.innerHTML = "";

    data.tasks.forEach(task => {
        let item = document.createElement("div");
        item.className = "task-item";

        let text = document.createElement("span");
        text.textContent =
            task.title + " | " + task.subject + " | " + (task.date || "No deadline");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = () => {
            task.completed = checkbox.checked;
            saveData();
            loadTasks();
            loadDashboard();
        };

        item.append(text, checkbox);
        list.appendChild(item);
    });

    if(data.tasks.length === 0) {
        list.textContent = "No assignments available.";
    }
}

// DASHBOARD

function loadDashboard() {
    if(!data.user) return;

    document.getElementById("welcome").innerText =
        "Welcome " + data.user.name + " 👋";

    document.getElementById("subjectCount").innerText =
        data.subjects.length;

    document.getElementById("taskCount").innerText =
        data.tasks.length;

    let completed = data.tasks.filter(t => t.completed).length;

    document.getElementById("completedCount").innerText =
        completed;

    let percentage = data.tasks.length
        ? Math.round(completed / data.tasks.length * 100)
        : 0;

    document.getElementById("progressCount").innerText =
        percentage + "%";

    let upcoming = document.getElementById("dashboardExams");

    upcoming.innerHTML = "";

    data.exams
        .filter(e => e.date >= new Date().toISOString().slice(0,10))
        .sort((a,b) => a.date.localeCompare(b.date))
        .forEach(exam => {
            let item = document.createElement("div");
            item.className = "data-item";
            item.textContent =
                exam.subject + " | " + exam.title + " | " + exam.date;

            upcoming.appendChild(item);
        });
}

// ANALYTICS

function loadAnalytics() {
    let completed = data.tasks.filter(t => t.completed).length;

    let percentage = data.tasks.length
        ? Math.round(completed / data.tasks.length * 100)
        : 0;

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("analyticsText").innerText =
        percentage + "% Completed";
}

// MINI LIBRARY MANAGEMENT

function addLibraryResource() {

    let title = document.getElementById("bookTitle").value.trim();
    let category = document.getElementById("bookCategory").value;
    let subject = document.getElementById("bookSubject").value.trim();
    let link = document.getElementById("bookLink").value.trim();
    let description = document.getElementById("bookDescription").value.trim();

    if (!title) {
        alert("Please enter resource name");
        return;
    }

    data.library.push({
        id: Date.now(),
        title: title,
        category: category,
        subject: subject,
        link: link,
        description: description,
        favorite: false
    });

    saveData();

    document.getElementById("bookTitle").value = "";
    document.getElementById("bookSubject").value = "";
    document.getElementById("bookLink").value = "";
    document.getElementById("bookDescription").value = "";

    loadLibrary();

    alert("Resource added to Mini Library!");
}


// DISPLAY LIBRARY RESOURCES

function loadLibrary() {

    let list = document.getElementById("libraryList");

    if (!list) return;

    list.innerHTML = "";

    let search = document.getElementById("librarySearch")
        .value.toLowerCase();

    let filter = document.getElementById("libraryFilter").value;

    let resources = data.library.filter(item => {

        let matchesSearch =
            item.title.toLowerCase().includes(search) ||
            item.subject.toLowerCase().includes(search) ||
            item.description.toLowerCase().includes(search);

        let matchesCategory =
            filter === "All" || item.category === filter;

        return matchesSearch && matchesCategory;

    });

    if (resources.length === 0) {
        list.innerHTML = "<p>No resources found.</p>";
        return;
    }

    resources.forEach(item => {

        let card = document.createElement("div");

        card.className = "library-card";

        let title = document.createElement("h3");
        title.textContent = item.title;

        let category = document.createElement("span");
        category.textContent = item.category;

        let subject = document.createElement("p");
        subject.textContent = "Subject: " + (item.subject || "General");

        let description = document.createElement("p");
        description.textContent = item.description;

        let favorite = document.createElement("button");
        favorite.textContent = item.favorite ? "★ Saved" : "☆ Favorite";

        favorite.onclick = () => toggleFavorite(item.id);

        card.append(title, category, subject, description, favorite);

        if (item.link) {
            let link = document.createElement("a");

            link.href = item.link;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Open Resource ↗";

            card.appendChild(link);
        }

        let remove = document.createElement("button");

        remove.textContent = "Delete";
        remove.className = "delete-btn";

        remove.onclick = () => deleteLibraryResource(item.id);

        card.appendChild(remove);

        list.appendChild(card);

    });
}


// FAVORITE RESOURCES

function toggleFavorite(id) {

    let item = data.library.find(x => x.id === id);

    if (!item) return;

    item.favorite = !item.favorite;

    saveData();
    loadLibrary();
}


// DELETE RESOURCE

function deleteLibraryResource(id) {

    if (!confirm("Delete this resource?")) return;

    data.library = data.library.filter(item => item.id !== id);

    saveData();
    loadLibrary();
}

// STARTUP

if(data.user) {
    // Show login page initially; authenticate when the student signs in.
}