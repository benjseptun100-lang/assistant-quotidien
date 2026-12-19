const today = document.querySelector("#today");
const themeButton = document.querySelector("#themeButton");
const themeIcon = document.querySelector("#themeIcon");
const actionList = document.querySelector("#actionList");
const actionCount = document.querySelector("#actionCount");
const monthlySavings = document.querySelector("#monthlySavings");
const co2Saved = document.querySelector("#co2Saved");
const impactRing = document.querySelector("#impactRing");
const impactPercent = document.querySelector("#impactPercent");
const streakLabel = document.querySelector("#streakLabel");
const profileName = document.querySelector("#profileName");
const monthlyGoal = document.querySelector("#monthlyGoal");
const goalSavings = document.querySelector("#goalSavings");
const goalPercent = document.querySelector("#goalPercent");
const goalBar = document.querySelector("#goalBar");
const weekChart = document.querySelector("#weekChart");
const bestLever = document.querySelector("#bestLever");
const actionDialog = document.querySelector("#actionDialog");
const actionForm = document.querySelector("#actionForm");
const premiumDialog = document.querySelector("#premiumDialog");
const profileLabel = document.querySelector("#profileLabel");
const enableNotifications = document.querySelector("#enableNotifications");
const categoryBreakdown = document.querySelector("#categoryBreakdown");
const installApp = document.querySelector("#installApp");
const historyList = document.querySelector("#historyList");
const onboardingDialog = document.querySelector("#onboardingDialog");
let installPrompt = null;

const presetActions = [
  { id: "heating", title: "Baisser le chauffage de 1 °C", saving: 1.8, co2: 0.7, emoji: "🌡️", category: "chauffage" },
  { id: "lamp", title: "Éteindre les lampes inutiles", saving: 0.6, co2: 0.3, emoji: "💡", category: "electricite" },
  { id: "shower", title: "Réduire la douche de 2 minutes", saving: 0.9, co2: 0.5, emoji: "🚿", category: "eau" },
  { id: "unplug", title: "Débrancher les appareils en veille", saving: 0.4, co2: 0.2, emoji: "🔌", category: "electricite" }
];

let actions = JSON.parse(localStorage.getItem("ecopulse-actions") || "[]");
let customActions = JSON.parse(localStorage.getItem("ecopulse-custom-actions") || "[]");
let profile = JSON.parse(localStorage.getItem("ecopulse-profile") || "{}");
let activeCategory = "all";

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthActions() {
  const prefix = localDateKey().slice(0, 7);
  return actions.filter((item) => item.date?.startsWith(prefix));
}

function todayActions() {
  const todayKey = localDateKey();
  return actions.filter((item) => item.date === todayKey);
}

function currentStreak() {
  const activeDates = new Set(actions.map((item) => item.date));
  let streak = 0;
  const cursor = new Date();
  while (activeDates.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function save() {
  localStorage.setItem("ecopulse-actions", JSON.stringify(actions));
  localStorage.setItem("ecopulse-custom-actions", JSON.stringify(customActions));
  localStorage.setItem("ecopulse-profile", JSON.stringify(profile));
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function renderActions() {
  const all = [...presetActions, ...customActions];
  const visible = activeCategory === "all"
    ? all
    : all.filter((item) => item.category === activeCategory);
  const todayItems = todayActions();
  const monthItems = monthActions();
  actionList.innerHTML = visible.map((action) => {
    const completed = todayItems.some((item) => item.id === action.id);
    return `
      <article class="action-row ${completed ? "done" : ""}" data-id="${action.id}">
        <div class="action-icon">${action.emoji || "🌱"}</div>
        <div class="action-text">
          <strong>${escapeHtml(action.title)}</strong>
          <span>≈ ${action.saving.toFixed(1)} € · ${action.co2.toFixed(1)} kg CO₂</span>
        </div>
        <button class="action-toggle" type="button" aria-label="${completed ? "Annuler" : "Valider"}">${completed ? "✓" : ""}</button>
      </article>
    `;
  }).join("");

  actionCount.textContent = `${todayItems.filter((item) => visible.some((action) => action.id === item.id)).length} / ${visible.length}`;
  const saving = monthItems.reduce((sum, item) => sum + item.saving, 0);
  const co2 = monthItems.reduce((sum, item) => sum + item.co2, 0);
  monthlySavings.textContent = `${saving.toFixed(1)} €`;
  co2Saved.textContent = `${co2.toFixed(1)} kg CO₂ évités`;

  const goal = Number(profile.goal || 25);
  const percent = Math.min(100, Math.round((saving / goal) * 100));
  impactPercent.textContent = `${percent}%`;
  impactRing.style.setProperty("--ring", percent);
  impactRing.setAttribute("aria-label", `Objectif ${percent}%`);
  goalSavings.textContent = `${goal} €`;
  goalPercent.textContent = `${percent}%`;
  goalBar.style.width = `${percent}%`;

  const savedDays = currentStreak();
  streakLabel.textContent = `${savedDays} jour${savedDays > 1 ? "s" : ""}`;

  renderWeek();
  updateBestLever();
  renderCategoryBreakdown();
  renderHistory();
}

function renderHistory() {
  const rows = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    const key = localDateKey(date);
    const dayActions = actions.filter((item) => item.date === key);
    const saving = dayActions.reduce((sum, item) => sum + item.saving, 0);
    const day = new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(date);
    const number = date.getDate();

    rows.push(`
      <div class="history-row">
        <div class="history-date"><div>${number}<small>${day}</small></div></div>
        <div class="history-info">
          <strong>${offset === 0 ? "Aujourd'hui" : date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</strong>
          <span>${dayActions.length} action${dayActions.length > 1 ? "s" : ""} validée${dayActions.length > 1 ? "s" : ""}</span>
        </div>
        <span class="history-saving">${saving.toFixed(1)} €</span>
      </div>
    `);
  }
  historyList.innerHTML = rows.join("");
}

function renderCategoryBreakdown() {
  const labels = {
    chauffage: "Chauffage",
    eau: "Eau",
    electricite: "Électricité"
  };
  const categories = ["chauffage", "eau", "electricite"];
  const monthItems = monthActions();
  const values = Object.fromEntries(categories.map((category) => [
    category,
    monthItems.filter((item) => item.category === category)
      .reduce((sum, item) => sum + item.saving, 0)
  ]));
  const max = Math.max(...Object.values(values), 1);

  categoryBreakdown.innerHTML = categories.map((category) => `
    <div class="breakdown-row">
      <strong>${labels[category]}</strong>
      <div class="breakdown-track"><span style="width:${Math.round((values[category] / max) * 100)}%"></span></div>
      <span>${values[category].toFixed(1)} €</span>
    </div>
  `).join("");
}

function renderWeek() {
  const labels = ["L", "M", "M", "J", "V", "S", "D"];
  const values = labels.map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    return actions.filter((item) => item.date === key).reduce((sum, item) => sum + item.saving, 0);
  });
  const max = Math.max(...values, 1);
  weekChart.innerHTML = labels.map((label, index) => `
    <div class="chart-day">
      <span class="chart-bar" style="height:${Math.max(8, Math.round((values[index] / max) * 88))}px"></span>
      <small>${label}</small>
    </div>
  `).join("");
}

function updateBestLever() {
  const monthItems = monthActions();
  if (!monthItems.length) {
    bestLever.textContent = "Complétez une action pour découvrir votre potentiel d'épargne.";
    return;
  }
  const highest = [...monthItems].sort((a, b) => b.saving - a.saving)[0];
  bestLever.textContent = `${highest.title} pourrait devenir votre action la plus efficace.`;
}

actionList.addEventListener("click", (event) => {
  const row = event.target.closest(".action-row");
  if (!row) return;
  const all = [...presetActions, ...customActions];
  const action = all.find((item) => item.id === row.dataset.id);
  if (!action) return;

  const todayKey = localDateKey();
  const existing = actions.find((item) => item.id === action.id && item.date === todayKey);
  if (existing) {
    actions = actions.filter((item) => !(item.id === action.id && item.date === todayKey));
  } else {
    actions.push({ ...action, date: todayKey });
  }
  save();
  renderActions();
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.view}`).classList.add("active");
  });
});

document.querySelector("#addActionButton").addEventListener("click", () => actionDialog.showModal());
document.querySelector("#closeDialog").addEventListener("click", () => actionDialog.close());

document.querySelectorAll(".category-filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-filter").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderActions();
  });
});

actionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.querySelector("#actionTitle").value.trim();
  const saving = Number(document.querySelector("#actionSaving").value);
  const co2 = Number(document.querySelector("#actionCo2").value);
  const category = document.querySelector("#actionCategory").value;
  if (!title) return;
  customActions.unshift({
    id: crypto.randomUUID(),
    title,
    saving,
    co2,
    emoji: "🌱",
    category
  });
  save();
  actionForm.reset();
  actionDialog.close();
  renderActions();
});

document.querySelector("#openPremium").addEventListener("click", () => premiumDialog.showModal());
document.querySelector("#closePremium").addEventListener("click", () => premiumDialog.close());
document.querySelector("#activatePremium").addEventListener("click", (event) => {
  profile.premium = true;
  save();
  event.currentTarget.textContent = "EcoPulse+ activé";
  event.currentTarget.disabled = true;
  document.querySelector(".premium-chip").textContent = "EcoPulse+";
});

profileName.value = profile.name || "";
monthlyGoal.value = profile.goal || 25;
profileName.addEventListener("input", () => {
  profile.name = profileName.value.trim();
  save();
});
monthlyGoal.addEventListener("change", () => {
  profile.goal = Math.max(5, Number(monthlyGoal.value) || 25);
  monthlyGoal.value = profile.goal;
  save();
  renderActions();
});

document.querySelector("#enableNotifications").addEventListener("click", async (event) => {
  if (!("Notification" in window)) {
    event.currentTarget.textContent = "Rappels non disponibles";
    return;
  }
  const permission = await Notification.requestPermission();
  if (permission === "granted") {
    profile.notifications = true;
    save();
    event.currentTarget.textContent = "Rappels activés";
  } else {
    event.currentTarget.textContent = "Rappels refusés";
  }
});

document.querySelector("#exportData").addEventListener("click", () => {
  const header = "date,action,economie_euros,co2_kg";
  const rows = actions.map((item) =>
    [item.date, item.title, item.saving, item.co2]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(",")
  );
  const csv = [header, ...rows].join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "ecopulse-donnees.csv";
  link.click();
  URL.revokeObjectURL(url);
});

document.querySelector("#resetData").addEventListener("click", () => {
  if (!confirm("Effacer toutes les actions et préférences EcoPulse ?")) return;
  actions = [];
  customActions = [];
  profile = {};
  localStorage.removeItem("ecopulse-actions");
  localStorage.removeItem("ecopulse-custom-actions");
  localStorage.removeItem("ecopulse-profile");
  profileName.value = "";
  monthlyGoal.value = 25;
  profileLabel.textContent = "Éco-débutant";
  enableNotifications.textContent = "Activer les rappels quotidiens";
  document.querySelector(".premium-chip").textContent = "Premium";
  renderActions();
  onboardingName.value = "";
  onboardingGoal.value = "25";
  onboardingDialog.showModal();
});

function setTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem("ecopulse-theme", theme);
}
themeButton.addEventListener("click", () => {
  setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");
});

const savedTheme = localStorage.getItem("ecopulse-theme");
setTheme(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

today.textContent = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date());

if (profile.premium) {
  document.querySelector(".premium-chip").textContent = "EcoPulse+";
}
if (profile.notifications) {
  enableNotifications.textContent = "Rappels activés";
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installApp.hidden = false;
});

installApp.addEventListener("click", async () => {
  if (!installPrompt) {
    installApp.textContent = "Déjà installée ou navigateur incompatible";
    return;
  }
  installPrompt.prompt();
  const choice = await installPrompt.userChoice;
  if (choice.outcome === "accepted") {
    installApp.textContent = "EcoPulse installée";
  }
  installPrompt = null;
  installApp.hidden = choice.outcome === "accepted";
});

window.addEventListener("appinstalled", () => {
  installApp.hidden = true;
  profile.installed = true;
  save();
});

const onboardingName = document.querySelector("#onboardingName");
const onboardingGoal = document.querySelector("#onboardingGoal");
document.querySelector("#startEcoPulse").addEventListener("click", () => {
  profile.name = onboardingName.value.trim();
  profile.goal = Number(onboardingGoal.value);
  profile.onboarded = true;
  profileName.value = profile.name;
  monthlyGoal.value = profile.goal;
  save();
  onboardingDialog.close();
  renderActions();
});

if (!profile.onboarded) {
  onboardingName.value = profile.name || "";
  onboardingGoal.value = String(profile.goal || 25);
  window.addEventListener("load", () => {
    if (!onboardingDialog.open) onboardingDialog.showModal();
  });
}

const monthSaving = monthActions().reduce((sum, item) => sum + item.saving, 0);
if (profile.premium) {
  profileLabel.textContent = "EcoPulse+ actif";
} else if (monthSaving >= 25) {
  profileLabel.textContent = "Éco-expert";
} else if (monthSaving >= 10) {
  profileLabel.textContent = "Éco-acteur";
} else {
  profileLabel.textContent = "Éco-débutant";
}
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(console.error));
}

renderActions();
