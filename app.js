const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const progressLabel = document.querySelector("#progressLabel");
const progressPercent = document.querySelector("#progressPercent");
const progressRing = document.querySelector("#progressRing");
const clearCompleted = document.querySelector("#clearCompleted");
const themeButton = document.querySelector("#themeButton");
const themeIcon = document.querySelector("#themeIcon");
const greeting = document.querySelector("#greeting");
const profileName = document.querySelector("#profileName");
const habitForm = document.querySelector("#habitForm");
const habitInput = document.querySelector("#habitInput");
const habitList = document.querySelector("#habitList");
const habitProgressLabel = document.querySelector("#habitProgressLabel");
const habitProgressPercent = document.querySelector("#habitProgressPercent");
const habitProgressRing = document.querySelector("#habitProgressRing");
const resetData = document.querySelector("#resetData");

let tasks = JSON.parse(localStorage.getItem("assistant-daily-tasks") || "[]");
let habits = JSON.parse(localStorage.getItem("assistant-daily-habits") || "[]");
let profile = JSON.parse(localStorage.getItem("assistant-daily-profile") || "{}");

function saveTasks() {
  localStorage.setItem("assistant-daily-tasks", JSON.stringify(tasks));
}

function saveHabits() {
  localStorage.setItem("assistant-daily-habits", JSON.stringify(habits));
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function render() {
  taskList.innerHTML = tasks.map((task) => `
    <li class="task-row ${task.done ? "done" : ""}" data-id="${task.id}">
      <button class="task-check" type="button" aria-label="${task.done ? "Marquer comme à faire" : "Marquer comme terminée"}">${task.done ? "✓" : ""}</button>
      <span class="task-title">${escapeHtml(task.title)}</span>
      <button class="delete-task" type="button" aria-label="Supprimer la tâche">×</button>
    </li>
  `).join("");

  const completed = tasks.filter((task) => task.done).length;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  progressLabel.textContent = `${completed} sur ${tasks.length}`;
  progressPercent.textContent = `${percent}%`;
  progressRing.style.setProperty("--ring", percent);
  progressRing.setAttribute("aria-label", `Progression ${percent}%`);
  emptyState.classList.toggle("visible", tasks.length === 0);
}

function renderHabits() {
  habitList.innerHTML = habits.map((habit) => `
    <li class="task-row ${habit.done ? "done" : ""}" data-id="${habit.id}">
      <button class="task-check" type="button" aria-label="${habit.done ? "Marquer comme à faire" : "Marquer comme terminée"}">${habit.done ? "✓" : ""}</button>
      <span class="task-title">${escapeHtml(habit.title)}</span>
      <button class="delete-task" type="button" aria-label="Supprimer l'habitude">×</button>
    </li>
  `).join("");

  const completed = habits.filter((habit) => habit.done).length;
  const percent = habits.length ? Math.round((completed / habits.length) * 100) : 0;
  habitProgressLabel.textContent = `${completed} sur ${habits.length}`;
  habitProgressPercent.textContent = `${percent}%`;
  habitProgressRing.style.setProperty("--ring", percent);
  habitProgressRing.setAttribute("aria-label", `Progression ${percent}%`);
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  tasks.unshift({ id: crypto.randomUUID(), title, done: false });
  taskInput.value = "";
  saveTasks();
  render();
});

taskList.addEventListener("click", (event) => {
  const row = event.target.closest(".task-row");
  if (!row) return;

  if (event.target.matches(".task-check")) {
    const task = tasks.find((item) => item.id === row.dataset.id);
    if (task) task.done = !task.done;
  }

  if (event.target.matches(".delete-task")) {
    tasks = tasks.filter((item) => item.id !== row.dataset.id);
  }

  saveTasks();
  render();
});

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  render();
});

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = habitInput.value.trim();
  if (!title) return;
  habits.unshift({ id: crypto.randomUUID(), title, done: false });
  habitInput.value = "";
  saveHabits();
  renderHabits();
});

habitList.addEventListener("click", (event) => {
  const row = event.target.closest(".task-row");
  if (!row) return;
  const habit = habits.find((item) => item.id === row.dataset.id);

  if (event.target.matches(".task-check") && habit) {
    habit.done = !habit.done;
  }
  if (event.target.matches(".delete-task")) {
    habits = habits.filter((item) => item.id !== row.dataset.id);
  }

  saveHabits();
  renderHabits();
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.view}`).classList.add("active");
  });
});

function setTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem("assistant-daily-theme", theme);
}

themeButton.addEventListener("click", () => {
  setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");
});

const savedTheme = localStorage.getItem("assistant-daily-theme");
setTheme(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

profileName.value = profile.name || "";
function updateGreeting() {
  const name = profileName.value.trim();
  greeting.textContent = name ? `Bonjour ${name} !` : "Bonjour !";
  profile = { name };
  localStorage.setItem("assistant-daily-profile", JSON.stringify(profile));
}
profileName.addEventListener("input", updateGreeting);
updateGreeting();

resetData.addEventListener("click", () => {
  if (!confirm("Effacer toutes les tâches, habitudes et préférences ?")) return;
  localStorage.removeItem("assistant-daily-tasks");
  localStorage.removeItem("assistant-daily-habits");
  localStorage.removeItem("assistant-daily-profile");
  tasks = [];
  habits = [];
  profileName.value = "";
  updateGreeting();
  render();
  renderHabits();
});

document.querySelector("#today").textContent = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date());

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(console.error);
  });
}

render();
renderHabits();
