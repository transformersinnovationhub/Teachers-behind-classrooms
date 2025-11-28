// -------- LIVE CLASS SIMULATION --------
const liveContent = document.getElementById("liveContent");
const startLiveBtn = document.getElementById("startLiveBtn");
const liveClassCard = document.getElementById("liveClassCard");

startLiveBtn.onclick = () => {
    liveClassCard.classList.add("live-active");
    liveContent.innerHTML = `
        <h3>🔴 Live Class Ongoing</h3>
        <p>Teacher: Mr. Daniel</p>
        <p>Subject: Mathematics</p>
        <button class="btn" id="endLiveBtn">End Class</button>
    `;

    document.getElementById("endLiveBtn").onclick = () => {
        liveClassCard.classList.remove("live-active");
        liveContent.innerHTML = `
            <p>No active live session</p>
            <button id="startLiveBtn" class="btn primary">Start Live Class</button>
        `;
    };
};

// -------- DYNAMIC DATA --------
const scheduleData = [
    { subject: "Mathematics", time: "9:00 AM – 10:00 AM" },
    { subject: "English Language", time: "10:30 AM – 11:30 AM" },
    { subject: "Basic Science", time: "12:00 PM – 1:00 PM" }
];

const courses = [
    { title: "Mathematics", lessons: 15, assignments: 6, progress: 70 },
    { title: "English Language", lessons: 12, assignments: 5, progress: 55 },
    { title: "Basic Science", lessons: 18, assignments: 7, progress: 80 },
    { title: "Agricultural Science", lessons: 10, assignments: 3, progress: 40 }
];

const assignments = [
    { title: "Math – Algebra", due: "Tomorrow" },
    { title: "English – Essay Writing", due: "In 2 days" }
];

const exams = [
    { title: "Mathematics Exam", in: "4 days" },
    { title: "English Exam", in: "7 days" }
];

// -------- RENDER SCHEDULE --------
let scheduleList = document.getElementById("scheduleList");
scheduleData.forEach(item => {
    scheduleList.innerHTML += `
        <div class="schedule-item">
            <div>
                <h4>${item.subject}</h4>
                <p>${item.time}</p>
            </div>
            <button class="btn small">Enter</button>
        </div>
    `;
});

// -------- RENDER COURSES --------
let courseGrid = document.getElementById("courseGrid");
courses.forEach((c,i) => {
    courseGrid.innerHTML += `
        <div class="course-card" data-index="${i}">
            <h4>${c.title}</h4>
            <p>${c.lessons} Lessons • ${c.assignments} Assignments</p>
        </div>
    `;
});

// -------- COURSE MODAL --------
const courseModal = document.getElementById("courseModal");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const progressFill = document.getElementById("progressFill");

document.querySelectorAll(".course-card").forEach(card => {
    card.onclick = () => {
        let i = card.dataset.index;
        modalTitle.innerHTML = courses[i].title;
        modalDesc.innerHTML = `${courses[i].lessons} lessons completed.`;
        progressFill.style.width = `${courses[i].progress}%`;

        courseModal.classList.remove("hidden");
    };
});

document.getElementById("closeModal").onclick = () =>
    courseModal.classList.add("hidden");


// -------- ASSIGNMENTS --------
let assignList = document.getElementById("assignmentList");
assignments.forEach(a => {
    assignList.innerHTML += `
        <div class="assign-item">
            <h4>${a.title}</h4>
            <p>Due: ${a.due}</p>
        </div>
    `;
});

// -------- EXAMS --------
let examList = document.getElementById("examList");
exams.forEach(e => {
    examList.innerHTML += `
        <div class="exam-item">
            <h4>${e.title}</h4>
            <p>${e.in}</p>
        </div>
    `;
});

// -------- CALENDAR HEATMAP --------
const canvas = document.getElementById("calendarHeatmap");
const ctx = canvas.getContext("2d");
canvas.width = 300;
canvas.height = 120;

for (let i = 0; i < 7; i++) {
    let height = Math.random() * 80;
    ctx.fillStyle = "#007bff";
    ctx.fillRect(20 + i * 40, 100 - height, 25, height);
}


// -------- JOIN CLASS MODAL --------
const joinClassBtn = document.getElementById("joinClassBtn");
const joinModal = document.getElementById("joinModal");
const closeJoin = document.getElementById("closeJoin");

joinClassBtn.onclick = () => joinModal.classList.remove("hidden");
closeJoin.onclick = () => joinModal.classList.add("hidden");
