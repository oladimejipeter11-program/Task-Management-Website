const STORAGE_KEY = "taskfilter_tasks_v1";
const ITEMS_PER_PAGE = 5;

const DEFAULT_TASKS = [
  {
    id: 1,
    title: "Study JavaScript concepts",
    description: "Learn about closures and promises",
    priority: "medium",
    dueDate: "2026-12-10T17:00",
    dueLabel: "Today, 5:00 PM",
    important: false,
    completed: false
  },
  {
    id: 2,
    title: "Read a tech article",
    description: "Read about modern web development",
    priority: "low",
    dueDate: "2026-12-11T19:00",
    dueLabel: "Tomorrow, 7:00 PM",
    important: false,
    completed: false
  },
  {
    id: 3,
    title: "Prepare presentation slides",
    description: "For the next class",
    priority: "medium",
    dueDate: "2026-12-11T09:00",
    dueLabel: "Dec 11, 2026",
    important: true,
    completed: false
  },
  {
    id: 4,
    title: "Finish the Taskfilter project",
    description: "Complete the frontend design",
    priority: "high",
    dueDate: "2026-12-12T17:00",
    dueLabel: "Dec 12, 2026",
    important: false,
    completed: false
  },
  {
    id: 5,
    title: "Plan study schedule",
    description: "Organise your study plan",
    priority: "low",
    dueDate: "2026-12-10T12:00",
    dueLabel: "Dec 10, 2026",
    important: false,
    completed: false
  }
];

const ICONS = {
  calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
  starOutline: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
  starFilled: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
  edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
  trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>'
};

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
let currentFilter = "all";
let searchQuery = "";
let currentPage = 1;
let editingTaskId = null;

const taskListEl = document.getElementById("task-list");
const filterTabs = document.querySelectorAll(".tab-btn");
const searchInput = document.getElementById("task-search");
const paginationNav = document.querySelector(".pagination");

const countAllEl = document.getElementById("count-all");
const countPendingEl = document.getElementById("count-pending");
const countImportantEl = document.getElementById("count-important");
const countCompletedEl = document.getElementById("count-completed");
const visibleCountEl = document.getElementById("visible-count");
const pendingSummaryCountEl = document.getElementById("pending-summary-count");

const taskModal = document.getElementById("task-modal");
const taskForm = document.getElementById("task-form");
const modalTitleEl = document.getElementById("modal-title");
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
    year: "numeric"
  });
}

function getFilteredTasks() {
  return tasks
    .filter((task) => {
      if (currentFilter === "pending") return !task.completed;
      if (currentFilter === "important") return task.important;
      if (currentFilter === "completed") return task.completed;
      return true;
    })
    .filter((task) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      );
    });
}

function updateCounts(paginatedCount) {
  const counts = tasks.reduce(
    (acc, task) => {
      acc.all += 1;
      if (task.completed) {
        acc.completed += 1;
      } else {
        acc.pending += 1;
      }
      if (task.important) {
        acc.important += 1;
      }
      return acc;
    },
    { all: 0, pending: 0, important: 0, completed: 0 }
  );

  countAllEl.textContent = counts.all;
  countPendingEl.textContent = counts.pending;
  countImportantEl.textContent = counts.important;
  countCompletedEl.textContent = counts.completed;

  visibleCountEl.textContent = paginatedCount;
  pendingSummaryCountEl.textContent = counts.pending;
}

function renderPagination(totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  const pageButtonsHTML = pageNumbers
    .map((page) => {
      const isActive = page === currentPage;
      return `
        <button type="button"
                class="page-btn ${isActive ? "active" : ""}"
                data-page="${page}"
                ${isActive ? 'aria-current="page"' : ""}>
          ${page}
        </button>
      `;
    })
    .join("");

  paginationNav.innerHTML = `
    <button type="button"
            class="page-btn"
            data-action="prev"
            aria-label="Previous page"
            ${currentPage === 1 ? "disabled" : ""}>
      &lsaquo;
    </button>
    ${pageButtonsHTML}
    <button type="button"
            class="page-btn"
            data-action="next"
            aria-label="Next page"
            ${currentPage === totalPages ? "disabled" : ""}>
      &rsaquo;
    </button>
  `;
}

function renderTasks() {
  const filteredTasks = getFilteredTasks();
  const totalFiltered = filteredTasks.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / ITEMS_PER_PAGE));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTasks = filteredTasks.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  updateCounts(paginatedTasks.length);
  renderPagination(totalFiltered);

  if (paginatedTasks.length === 0) {
    taskListEl.innerHTML = `
      <li class="task-item" style="justify-content: center; color: var(--text-muted); padding: 36px;">
        No tasks found matching this filter.
      </li>
    `;
    return;
  }

  taskListEl.innerHTML = paginatedTasks
    .map((task) => {
      const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
      const starIcon = task.important ? ICONS.starFilled : ICONS.starOutline;
      const starActiveClass = task.important ? "active" : "";

      return `
        <li class="task-item"
            data-id="${task.id}"
            data-priority="${task.priority}"
            data-important="${task.important}"
            data-completed="${task.completed}">
          <div class="task-info">
            <input type="checkbox"
                   id="task-${task.id}"
                   class="task-checkbox"
                   ${task.completed ? "checked" : ""}
                   aria-label="Mark ${task.title} as completed">
            <div class="task-details">
              <label for="task-${task.id}" class="task-title">${task.title}</label>
              <p class="task-desc">${task.description}</p>
            </div>
          </div>

          <div class="task-meta">
            <span class="badge priority-${task.priority}">${priorityLabel}</span>
            <time class="task-due" datetime="${task.dueDate}">
              ${ICONS.calendar}
              <span>${task.dueLabel}</span>
            </time>
            <div class="task-actions">
              <button type="button"
                      class="btn-icon btn-star ${starActiveClass}"
                      aria-label="${task.important ? "Remove from important" : "Mark as important"}"
                      aria-pressed="${task.important}">
                ${starIcon}
              </button>
              <button type="button" class="btn-icon btn-edit" aria-label="Edit task">${ICONS.edit}</button>
              <button type="button" class="btn-icon btn-delete" aria-label="Delete task">${ICONS.trash}</button>
            </div>
          </div>
        </li>
      `;
    })
    .join("");
}

function commitTasks(updatedTasks) {
  tasks = updatedTasks;
  saveTasksToStorage(tasks);
  renderTasks();
}

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    currentFilter = tab.dataset.filter;
    currentPage = 1;
    renderTasks();
  });
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();
  currentPage = 1;
  renderTasks();
});

paginationNav.addEventListener("click", (event) => {
  const btn = event.target.closest(".page-btn");
  if (!btn || btn.disabled) return;

  if (btn.dataset.action === "prev") {
    currentPage = Math.max(1, currentPage - 1);
  } else if (btn.dataset.action === "next") {
    currentPage += 1;
  } else if (btn.dataset.page) {
    currentPage = Number(btn.dataset.page);
  }

  renderTasks();
});

taskListEl.addEventListener("click", (event) => {
  const taskItem = event.target.closest(".task-item");
  if (!taskItem) return;

  const taskId = Number(taskItem.dataset.id);

  if (event.target.classList.contains("task-checkbox")) {
    commitTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  }

  if (event.target.closest(".btn-star")) {
    commitTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, important: !task.important } : task
      )
    );
  }

  if (event.target.closest(".btn-delete")) {
    commitTasks(tasks.filter((task) => task.id !== taskId));
  }

  if (event.target.closest(".btn-edit")) {
    const taskToEdit = tasks.find((task) => task.id === taskId);
    if (!taskToEdit) return;

    editingTaskId = taskId;
    modalTitleEl.textContent = "Edit Task";
    titleInput.value = taskToEdit.title;
    descInput.value = taskToEdit.description;
    priorityInput.value = taskToEdit.priority;
    dateInput.value = taskToEdit.dueDate || "";
    taskModal.showModal();
  }
});

openAddModalBtn.addEventListener("click", () => {
  editingTaskId = null;
  modalTitleEl.textContent = "Add New Task";
  taskForm.reset();
  priorityInput.value = "medium";
  taskModal.showModal();
});

function closeTaskModal() {
  taskModal.close();
  editingTaskId = null;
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

  if (editingTaskId !== null) {
    commitTasks(
      tasks.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title,
              description,
              priority,
              dueDate,
              dueLabel: formatDueDate(dueDate)
            }
          : task
      )
    );
  } else {
    const newTask = {
      id: Date.now(),
      title,
      description,
      priority,
      dueDate,
      dueLabel: formatDueDate(dueDate),
      important: false,
      completed: false
    };
    currentPage = 1;
    commitTasks([newTask, ...tasks]);
  }

  closeTaskModal();
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    tasks = loadTasksFromStorage();
    renderTasks();
  }
});

renderTasks();
