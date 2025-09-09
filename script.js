// Modernized quiz app JS with categories, profile, dashboard, and persistence

/* ---------------------------
  Sample quizzes per category
   - You can expand these arrays (or fetch externally)
----------------------------*/
const QUIZZES = {
  "General Knowledge": [
    { question: "Which is the most widely spoken language in the world?", options: ["Spanish","Mandarin","English","German"], correct: "Mandarin" },
    { question: "Which is the only continent without a desert?", options: ["North America","Asia","Africa","Europe"], correct: "Europe" },
    { question: "Who invented the computer?", options: ["Charles Babbage","Henry Luce","Henry Babbage","Charles Luce"], correct: "Charles Babbage" }
  ],

  "Coding": [
    { question: "Which language runs in a browser?", options: ["Python","C#","JavaScript","Java"], correct: "JavaScript" },
    { question: "What does CSS stand for?", options: ["Cascading Style Sheets","Computer Style Sheets","Creative Style System","Colorful Styling Sheets"], correct: "Cascading Style Sheets" },
    { question: "Which symbol is used for comments in JS?", options: ["//","/* */","#","<>"], correct: "//" }
  ],

  "Recent Events": [
    { question: "The Olympics are held every how many years?", options: ["2","3","4","5"], correct: "4" },
    { question: "Which body advocates global climate policy?", options: ["WHO","UNFCCC","IMF","WTO"], correct: "UNFCCC" },
    { question: "Which technology is used for large models like GPT?", options: ["SVM","CNN","Transformer","KNN"], correct: "Transformer" }
  ],

  "Science": [
    { question: "What planet is known as the Red Planet?", options: ["Venus","Mars","Jupiter","Mercury"], correct: "Mars" },
    { question: "What gas do plants absorb during photosynthesis?", options: ["Oxygen","Carbon Dioxide","Nitrogen","Hydrogen"], correct: "Carbon Dioxide" },
    { question: "What is the speed of light?", options: ["3x10^8 m/s","3x10^6 m/s","3x10^5 m/s","3x10^4 m/s"], correct: "3x10^8 m/s" }
  ],

  "Mathematics": [
    { question: "What is the value of π (Pi) up to 2 decimal places?", options: ["3.12","3.14","3.15","3.16"], correct: "3.14" },
    { question: "What is 12 × 8?", options: ["96","98","88","108"], correct: "96" },
    { question: "The square root of 144 is?", options: ["10","12","14","16"], correct: "12" }
  ],

  "History": [
    { question: "Who was the first President of the USA?", options: ["Abraham Lincoln","George Washington","Thomas Jefferson","John Adams"], correct: "George Washington" },
    { question: "In which year did World War II end?", options: ["1945","1940","1939","1950"], correct: "1945" },
    { question: "The Great Wall of China was primarily built to protect against?", options: ["Romans","Mongols","Japanese","Koreans"], correct: "Mongols" }
  ],

  "Sports": [
    { question: "How many players are on a football (soccer) team?", options: ["9","10","11","12"], correct: "11" },
    { question: "Who has won the most Grand Slam tennis titles (men)?", options: ["Roger Federer","Rafael Nadal","Novak Djokovic","Pete Sampras"], correct: "Novak Djokovic" },
    { question: "Cricket World Cup is held every how many years?", options: ["2","3","4","5"], correct: "4" }
  ],

  "Movies & Entertainment": [
    { question: "Which movie won the Oscar for Best Picture in 2023?", options: ["Avatar 2","Everything Everywhere All at Once","Top Gun: Maverick","The Fabelmans"], correct: "Everything Everywhere All at Once" },
    { question: "Who is known as the King of Pop?", options: ["Elvis Presley","Michael Jackson","Prince","Justin Bieber"], correct: "Michael Jackson" },
    { question: "Which is the highest-grossing film of all time?", options: ["Titanic","Avatar","Avengers: Endgame","The Lion King"], correct: "Avatar" }
  ],

  "Geography": [
    { question: "Which is the largest ocean on Earth?", options: ["Atlantic","Indian","Arctic","Pacific"], correct: "Pacific" },
    { question: "Mount Everest is located in which mountain range?", options: ["Andes","Alps","Himalayas","Rockies"], correct: "Himalayas" },
    { question: "Which country has the largest population?", options: ["India","USA","China","Russia"], correct: "China" }
  ],

  "Literature": [
    { question: "Who wrote 'Romeo and Juliet'?", options: ["William Shakespeare","Charles Dickens","Jane Austen","Mark Twain"], correct: "William Shakespeare" },
    { question: "Which is the longest novel ever written?", options: ["Les Misérables","In Search of Lost Time","War and Peace","Ulysses"], correct: "In Search of Lost Time" },
    { question: "Who is the author of 'Harry Potter' series?", options: ["J.K. Rowling","George R.R. Martin","J.R.R. Tolkien","C.S. Lewis"], correct: "J.K. Rowling" }
  ]
};


/* ---------------------------
   DOM references
----------------------------*/
const startScreen = document.getElementById("start-screen");
const toMainBtn = document.getElementById("to-main");
const categoryList = document.getElementById("category-list");
const startExamBtn = document.getElementById("start-exam");
const recentList = document.getElementById("recent-list");

const profileModal = document.getElementById("profile-modal");
const openProfileBtn = document.getElementById("open-profile");
const closeProfileBtn = document.getElementById("close-profile");
const saveProfileBtn = document.getElementById("save-profile");
const profileNameInput = document.getElementById("profile-name");
const profileAvatarSelect = document.getElementById("profile-avatar");

const dashboard = document.getElementById("dashboard");
const openDashboardBtn = document.getElementById("open-dashboard");
const closeDashboardBtn = document.getElementById("close-dashboard");
const dashboardCards = document.getElementById("dashboard-cards");
const attemptsTableBody = document.querySelector("#attempts-table tbody");
const clearDataBtn = document.getElementById("clear-data");

const quizScreen = document.getElementById("quiz-screen");
const displayContainer = document.getElementById("container");
const nextBtn = document.getElementById("next-button");
const cancelQuizBtn = document.getElementById("cancel-quiz");
const timeLeftEl = document.getElementById("time-left");
const currentQEl = document.getElementById("current-q");
const totalQEl = document.getElementById("total-q");

const scoreContainer = document.getElementById("score-container");
const userScoreEl = document.getElementById("user-score");
const viewDashboardBtn = document.getElementById("view-dashboard");
const restartBtn = document.getElementById("restart");

/* ---------------------------
   App state
----------------------------*/
let selectedCategory = null;
let profile = { name: "", avatar: "🧑" };
let attempts = []; // saved attempts: {date, category, score, total}
let recent = [];   // recent activities strings

// quiz runtime
let quizArray = [];
let questionCount = 0;
let scoreCount = 0;
let count = 11;
let countdown;

/* ---------------------------
   Persistence helpers (localStorage)
----------------------------*/
const STORAGE_KEYS = {
  PROFILE: "quizlab_profile_v1",
  ATTEMPTS: "quizlab_attempts_v1",
  RECENT: "quizlab_recent_v1"
};

function loadFromStorage(){
  const p = localStorage.getItem(STORAGE_KEYS.PROFILE);
  if(p) profile = JSON.parse(p);

  const a = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
  if(a) attempts = JSON.parse(a);

  const r = localStorage.getItem(STORAGE_KEYS.RECENT);
  if(r) recent = JSON.parse(r);
}
function saveProfile(){
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}
function saveAttempts(){
  localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
}
function saveRecent(){
  localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recent));
}

/* ---------------------------
   UI: Build category cards
----------------------------*/
function renderCategories(){
  categoryList.innerHTML = "";
  Object.keys(QUIZZES).forEach((cat) => {
    const card = document.createElement("div");
    card.className = "category-card";
    card.innerHTML = `<div class="category-icon">📚</div><div class="category-meta">${cat}<div class="category-sub" style="font-weight:300;font-size:0.85rem;color:#6b7280">${QUIZZES[cat].length} Qs</div></div>`;
    card.onclick = () => {
      document.querySelectorAll(".category-card").forEach(c=>c.classList.remove("active"));
      card.classList.add("active");
      selectedCategory = cat;
      startExamBtn.disabled = false;
    };
    categoryList.appendChild(card);
  });
}

/* ---------------------------
   Recent / Dashboard render
----------------------------*/
function renderRecent(){
  recentList.innerHTML = "";
  if(recent.length === 0){
    recentList.innerHTML = `<li style="color:#6b7280">No activity yet</li>`;
    return;
  }
  recent.slice().reverse().forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${item.message}</span><span class="recent-time">${item.time}</span>`;
    recentList.appendChild(li);
  });
}

function renderDashboard(){
  // stats per category
  dashboardCards.innerHTML = "";
  const categories = Object.keys(QUIZZES);
  categories.forEach(cat => {
    const attemptsForCat = attempts.filter(a => a.category === cat);
    const attemptsCount = attemptsForCat.length;
    const best = attemptsForCat.reduce((m, a) => Math.max(m, a.score), 0) || 0;
    const avg = attemptsForCat.length ? Math.round(attemptsForCat.reduce((s,a)=>s+a.score,0)/attemptsForCat.length) : 0;
    const el = document.createElement("div");
    el.className = "stat-card";
    el.innerHTML = `<h4>${cat}</h4><p>${best}/${QUIZZES[cat].length}</p><small style="color:var(--muted)">Best • Avg ${avg}</small>`;
    dashboardCards.appendChild(el);
  });

  // attempts table
  attemptsTableBody.innerHTML = "";
  attempts.slice().reverse().forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${new Date(a.date).toLocaleString()}</td><td>${a.category}</td><td>${a.score}</td><td>${a.total}</td>`;
    attemptsTableBody.appendChild(tr);
  });
}

/* ---------------------------
   Timer & quiz rendering
----------------------------*/
function timerDisplay(){
  clearInterval(countdown);
  count = 11;
  timeLeftEl.textContent = `${count}s`;
  countdown = setInterval(()=>{
    count--;
    timeLeftEl.textContent = `${count}s`;
    if(count <= 0){
      clearInterval(countdown);
      displayNext();
    }
  },1000);
}

function quizCreator(category){
  // deep clone quiz
  quizArray = JSON.parse(JSON.stringify(QUIZZES[category] || []));
  // shuffle questions & options
  quizArray.sort(()=>Math.random() - 0.5);
  quizArray.forEach(q=>{
    q.options.sort(()=>Math.random() - 0.5);
  });
  // build DOM
  displayContainer.innerHTML = "";
  quizArray.forEach((q, idx) => {
    const div = document.createElement("div");
    div.className = "container-mid hide";
    div.innerHTML = `<p class="question">${q.question}</p>
      ${q.options.map(opt => `<button class="option-div" onclick="window.app.checker(this, ${idx})">${opt}</button>`).join("")}`;
    displayContainer.appendChild(div);
  });
  totalQEl.textContent = quizArray.length;
}

function quizDisplay(index){
  const cards = document.querySelectorAll(".container-mid");
  cards.forEach(c => c.classList.add("hide"));
  if(cards[index]) cards[index].classList.remove("hide");
  currentQEl.textContent = index + 1;
}

/* Expose a global app object for onclick handlers */
window.app = {
  checker(userOption, idx){
    const question = document.getElementsByClassName("container-mid")[questionCount];
    const options = question.querySelectorAll(".option-div");
    const userSolution = userOption.innerText;
    if(userSolution === quizArray[questionCount].correct){
      userOption.classList.add("correct");
      scoreCount++;
    } else {
      userOption.classList.add("incorrect");
      options.forEach(el=>{
        if(el.innerText === quizArray[questionCount].correct) el.classList.add("correct");
      });
    }
    clearInterval(countdown);
    options.forEach(el=>el.disabled = true);
  }
};

/* Next / flow */
function displayNext(){
  questionCount++;
  if(questionCount === quizArray.length){
    // finish
    quizFinish();
    return;
  }
  quizDisplay(questionCount);
  count = 11;
  timerDisplay();
}

/* Finish & save attempt */
function quizFinish(){
  clearInterval(countdown);
  quizScreen.classList.add("hide");
  scoreContainer.classList.remove("hide");
  userScoreEl.innerText = `${profile.avatar || ""} ${profile.name ? profile.name + " — " : ""}You scored ${scoreCount} / ${quizArray.length}`;

  // save attempt
  const at = { date: Date.now(), category: selectedCategory, score: scoreCount, total: quizArray.length };
  attempts.push(at);
  saveAttempts();

  // push recent
  recent.push({ message: `${profile.name || "User"} attempted "${selectedCategory}" — ${scoreCount}/${quizArray.length}`, time: new Date().toLocaleString() });
  if(recent.length > 12) recent.shift();
  saveRecent();
  renderRecent();
  renderDashboard();
}

/* Start quiz flow */
function startQuiz(){
  if(!selectedCategory) return;
  // show quiz screen
  scoreContainer.classList.add("hide");
  startScreen.classList.add("hide");
  quizScreen.classList.remove("hide");
  // setup quiz
  questionCount = 0;
  scoreCount = 0;
  quizCreator(selectedCategory);
  quizDisplay(0);
  timerDisplay();
}

/* Cancel quiz */
function cancelQuiz(){
  clearInterval(countdown);
  quizScreen.classList.add("hide");
  startScreen.classList.remove("hide");
  recent.push({ message: `Quiz cancelled for "${selectedCategory}"`, time: new Date().toLocaleString() });
  if(recent.length > 12) recent.shift();
  saveRecent();
  renderRecent();
}

/* Profile modal */
openProfileBtn.onclick = () => {
  profileModal.classList.remove("hide");
  profileNameInput.value = profile.name || "";
  profileAvatarSelect.value = profile.avatar || "🧑";
};
closeProfileBtn.onclick = ()=> profileModal.classList.add("hide");
saveProfileBtn.onclick = ()=>{
  profile.name = profileNameInput.value.trim() || "Guest";
  profile.avatar = profileAvatarSelect.value;
  saveProfile();
  profileModal.classList.add("hide");
};

/* Dashboard */
openDashboardBtn.onclick = () => {
  dashboard.classList.remove("hide");
  renderDashboard();
};
closeDashboardBtn.onclick = () => dashboard.classList.add("hide");
clearDataBtn.onclick = () => {
  if(!confirm("Clear all saved attempts and recent activity?")) return;
  attempts = []; recent = []; saveAttempts(); saveRecent(); renderRecent(); renderDashboard();
};

/* other UI handlers */
toMainBtn.onclick = () => startScreen.classList.add("hide");
startExamBtn.onclick = startQuiz;
nextBtn.onclick = displayNext;
cancelQuizBtn.onclick = cancelQuiz;
viewDashboardBtn.onclick = () => { scoreContainer.classList.add("hide"); openDashboardBtn.click(); };
restartBtn.onclick = () => { scoreContainer.classList.add("hide"); startScreen.classList.remove("hide"); };

document.getElementById("restart").addEventListener("click", () => {
  // Also mapped in score controls already
  scoreContainer.classList.add("hide");
  startScreen.classList.remove("hide");
});

/* Init app */
function init(){
  loadFromStorage();
  renderCategories();
  renderRecent();
  renderDashboard();
  // populate profile UI if available
  if(profile.name) {
    profileNameInput.value = profile.name;
    profileAvatarSelect.value = profile.avatar || "🧑";
  }
  startScreen.classList.remove("hide");
}
init();

/* Expose some debug helpers on window if needed */
window.__quizlab = { QUIZZES, attempts, recent, profile };


