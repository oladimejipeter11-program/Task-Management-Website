const STORAGE_KEY = "taskfilter_tasks_v1";

const DEFAULT_TASKS = [
  {
    id: 1,
    title: "Study JavaScript concepts",
    description: "Learn about closures and promises",
    priority: "medium",
    dueDate: "2026-12-10T17:00",
    dueLabel: "Today, 5:00 PM",
    important: false,
    completed: false,
  },
  {
    id: 2,
    title: "Read a tech article",
    description: "Read about modern web development",
    priority: "low",
    dueDate: "2026-12-11T19:00",
    dueLabel: "Tomorrow, 7:00 PM",
    important: false,
    completed: false,
  },
  {
    id: 3,
    title: "Prepare presentation slides",
    description: "For the next class",
    priority: "medium",
    dueDate: "2026-12-11T09:00",
    dueLabel: "Dec 11, 2026",
    important: true,
    completed: false,
  },
  {
    id: 4,
    title: "Finish the Taskfilter project",
    description: "Complete the frontend design",
    priority: "high",
    dueDate: "2026-12-12T17:00",
    dueLabel: "Dec 12, 2026",
    important: false,
    completed: false,
  },
  {
    id: 5,
    title: "Plan study schedule",
    description: "Organise your study plan",
    priority: "low",
    dueDate: "2026-12-10T12:00",
    dueLabel: "Dec 10, 2026",
    important: false,
    completed: false,
  },
];

const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

if (loggedInUser) {
  document.getElementById("userrName").textContent = loggedInUser.name;
}

function loadTasksFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      saveTasksToStorage(DEFAULT_TASKS);
      return [...DEFAULT_TASKS];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_TASKS];
  } catch (error) {
    return [...DEFAULT_TASKS];
  }
}

function saveTasksToStorage(updatedTasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
  } catch (error) {
    console.error(error);
  }
}

let tasks = loadTasksFromStorage();
let searchQuery = "";

const statTotalEl = document.getElementById("stat-total");
const statCompletedEl = document.getElementById("stat-completed");
const statPendingEl = document.getElementById("stat-pending");
const statImportantEl = document.getElementById("stat-important");

const progressPercentEl = document.getElementById("progress-percent");
const progressRingEl = document.getElementById("progress-ring");
const ringPercentTextEl = document.getElementById("ring-percent-text");
const progressBarFillEl = document.getElementById("progress-bar-fill");
const progressCaptionEl = document.getElementById("progress-caption");

const countPriorityHighEl = document.getElementById("count-priority-high");
const countPriorityMediumEl = document.getElementById("count-priority-medium");
const countPriorityLowEl = document.getElementById("count-priority-low");
const meterHighEl = document.getElementById("meter-high");
const meterMediumEl = document.getElementById("meter-medium");
const meterLowEl = document.getElementById("meter-low");

const recentTaskListEl = document.getElementById("recent-task-list");
const searchInput = document.getElementById("dashboard-search");

const taskModal = document.getElementById("task-modal");
const taskForm = document.getElementById("task-form");
const openAddModalBtn = document.getElementById("open-add-modal");
const closeModalBtn = document.getElementById("close-modal");
const cancelModalBtn = document.getElementById("cancel-modal");
const titleInput = document.getElementById("task-title-input");
const descInput = document.getElementById("task-desc-input");
const priorityInput = document.getElementById("task-priority-input");
const dateInput = document.getElementById("task-date-input");

function formatDueDate(dateTimeStr) {
  if (!dateTimeStr) return "No due date";
  const date = new Date(dateTimeStr);
  if (Number.isNaN(date.getTime())) return dateTimeStr;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderDashboardMetrics() {
  const stats = tasks.reduce(
    (acc, task) => {
      acc.total += 1;
      if (task.completed) {
        acc.completed += 1;
      } else {
        acc.pending += 1;
      }
      if (task.important) {
        acc.important += 1;
      }
      if (task.priority === "high") acc.high += 1;
      if (task.priority === "medium") acc.medium += 1;
      if (task.priority === "low") acc.low += 1;
      return acc;
    },
    {
      total: 0,
      completed: 0,
      pending: 0,
      important: 0,
      high: 0,
      medium: 0,
      low: 0,
    },
  );

  statTotalEl.textContent = stats.total;
  statCompletedEl.textContent = stats.completed;
  statPendingEl.textContent = stats.pending;
  statImportantEl.textContent = stats.important;

  const percentage =
    stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);
  const degrees = Math.round((percentage / 100) * 360);

  progressPercentEl.textContent = `${percentage}%`;
  ringPercentTextEl.textContent = `${percentage}%`;
  progressRingEl.style.setProperty("--progress-deg", `${degrees}deg`);
  progressRingEl.setAttribute("aria-valuenow", percentage);
  progressBarFillEl.style.width = `${percentage}%`;
  progressCaptionEl.textContent = `${stats.completed} of ${stats.total} tasks completed`;

  countPriorityHighEl.textContent = stats.high;
  countPriorityMediumEl.textContent = stats.medium;
  countPriorityLowEl.textContent = stats.low;

  const safeTotal = stats.total || 1;
  meterHighEl.style.width = `${(stats.high / safeTotal) * 100}%`;
  meterMediumEl.style.width = `${(stats.medium / safeTotal) * 100}%`;
  meterLowEl.style.width = `${(stats.low / safeTotal) * 100}%`;
}

function renderRecentTasks() {
  const visibleTasks = tasks
    .filter((task) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      );
    })
    .slice(0, 5);

  if (visibleTasks.length === 0) {
    recentTaskListEl.innerHTML = `
      <li class="task-item" style="justify-content: center; color: var(--text-muted); padding: 32px;">
        No matching tasks found.
      </li>
    `;
    return;
  }

  recentTaskListEl.innerHTML = visibleTasks
    .map((task) => {
      const priorityLabel =
        task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
      const starSymbol = task.important ? "★" : "☆";
      const starActiveClass = task.important ? "active" : "";

      return `
        <li class="task-item"
            data-id="${task.id}"
            data-completed="${task.completed}">
          <div class="task-info">
            <input type="checkbox"
                   id="dash-task-${task.id}"
                   class="task-checkbox"
                   ${task.completed ? "checked" : ""}
                   aria-label="Mark ${task.title} as completed">
            <div class="task-details">
              <label for="dash-task-${task.id}" class="task-title">${task.title}</label>
              <p class="task-desc">${task.description}</p>
            </div>
          </div>

          <div class="task-meta">
            <span class="badge priority-${task.priority}">${priorityLabel}</span>
            <time class="task-due" datetime="${task.dueDate}">${task.dueLabel}</time>
            <button type="button"
                    class="btn-icon btn-star ${starActiveClass}"
                    aria-label="${task.important ? "Remove from important" : "Mark as important"}"
                    aria-pressed="${task.important}">
              ${starSymbol}
            </button>
          </div>
        </li>
      `;
    })
    .join("");
}

function renderAll() {
  renderDashboardMetrics();
  renderRecentTasks();
}

function commitTasks(updatedTasks) {
  tasks = updatedTasks;
  saveTasksToStorage(tasks);
  renderAll();
}

recentTaskListEl.addEventListener("click", (event) => {
  const taskItem = event.target.closest(".task-item");
  if (!taskItem) return;

  const taskId = Number(taskItem.dataset.id);

  if (event.target.classList.contains("task-checkbox")) {
    commitTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  if (event.target.closest(".btn-star")) {
    commitTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, important: !task.important } : task,
      ),
    );
  }
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();
  renderRecentTasks();
});

openAddModalBtn.addEventListener("click", () => {
  taskForm.reset();
  priorityInput.value = "medium";
  taskModal.showModal();
});

function closeTaskModal() {
  taskModal.close();
}

closeModalBtn.addEventListener("click", closeTaskModal);
cancelModalBtn.addEventListener("click", closeTaskModal);

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const description = descInput.value.trim();
  const priority = priorityInput.value;
  const dueDate = dateInput.value;

  if (!title) return;

  const newTask = {
    id: Date.now(),
    title,
    description,
    priority,
    dueDate,
    dueLabel: formatDueDate(dueDate),
    important: false,
    completed: false,
  };

  commitTasks([newTask, ...tasks]);
  closeTaskModal();
});

renderAll();
