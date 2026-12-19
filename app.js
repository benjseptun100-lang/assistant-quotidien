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

let tasks = JSON.parse(localStorage.getItem("assistant-daily-tasks") || "[]");

function saveTasks() {
  localStorage.setItem("assistant-daily-tasks", JSON.stringify(tasks));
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
