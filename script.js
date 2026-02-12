// Task Management System with LocalStorage
class TodoApp {
  constructor() {
    this.currentPriority = "low";
    this.currentFilter = "all";

    this.initializeElements();
    this.tasks = this.loadTasks();
    this.setupEventListeners();
    this.renderTasks();
    this.updateStats();
    this.updateCreatedDate();
  }

  initializeElements() {
    // Input elements
    this.taskInput = document.getElementById("taskInput");
    this.addTaskBtn = document.getElementById("addTaskBtn");
    this.tasksList = document.getElementById("tasksList");
    this.emptyState = document.getElementById("emptyState");

    // Priority buttons
    this.priorityBtns = document.querySelectorAll(".priority-btn");

    // Filter buttons
    this.filterBtns = document.querySelectorAll(".filter-btn");

    // Action buttons
    this.clearCompletedBtn = document.getElementById("clearCompleted");
    this.deleteAllBtn = document.getElementById("deleteAll");
    this.exportBtn = document.getElementById("exportBtn");
    this.themeToggle = document.getElementById("themeToggle");
    this.sortTasksBtn = document.getElementById("sortTasks");
    this.showHelpBtn = document.getElementById("showHelp");

    // Stats elements
    this.totalTasksEl = document.getElementById("total-tasks");
    this.pendingTasksEl = document.getElementById("pending-tasks");
    this.completedTasksEl = document.getElementById("completed-tasks");
    this.storageStatusEl = document.getElementById("storage-status");
    this.createdDateEl = document.getElementById("created-date");

    // Modal
    this.helpModal = document.getElementById("helpModal");
    this.closeModalBtn = document.querySelector(".close-modal");

    // Toast
    this.toast = document.getElementById("toast");
  }

  setupEventListeners() {
    // Add task
    this.addTaskBtn.addEventListener("click", () => this.addTask());
    this.taskInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask();
    });

    // Priority selection
    this.priorityBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        this.priorityBtns.forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        this.currentPriority = e.target.dataset.priority;
      });
    });

    // Filter tasks
    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        this.filterBtns.forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        this.currentFilter = e.target.dataset.filter;
        this.renderTasks();
      });
    });

    // Clear tasks
    this.clearCompletedBtn.addEventListener("click", () =>
      this.clearCompleted()
    );
    this.deleteAllBtn.addEventListener("click", () => this.deleteAll());

    // Export tasks
    this.exportBtn.addEventListener("click", () => this.exportTasks());

    // Theme toggle
    this.themeToggle.addEventListener("click", () => this.toggleTheme());

    // Sort tasks
    this.sortTasksBtn.addEventListener("click", () => this.sortTasks());

    // Help modal
    this.showHelpBtn.addEventListener("click", () => this.showHelp());
    this.closeModalBtn.addEventListener("click", () => this.hideHelp());
    window.addEventListener("click", (e) => {
      if (e.target === this.helpModal) this.hideHelp();
    });

    // Right-click to delete
    document.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".task-item")) {
        e.preventDefault();
        const taskId = e.target.closest(".task-item").dataset.id;
        this.deleteTask(taskId);
      }
    });
  }

  loadTasks() {
    const saved = localStorage.getItem("smartTodoTasks");
    if (saved) {
      const tasks = JSON.parse(saved);
      this.storageStatusEl.textContent = "Local (Saved)";
      return tasks.map((task) => ({
        ...task,
        createdAt: new Date(task.createdAt),
        completed: task.completed || false,
      }));
    }
    this.storageStatusEl.textContent = "Local (New)";
    return [];
  }

  saveTasks() {
    localStorage.setItem("smartTodoTasks", JSON.stringify(this.tasks));
    this.storageStatusEl.textContent = "Local (Saved)";
    this.showToast("Tasks saved successfully!");
  }

  addTask() {
    const text = this.taskInput.value.trim();
    if (!text) return;

    const task = {
      id: Date.now().toString(),
      text: text,
      priority: this.currentPriority,
      completed: false,
      createdAt: new Date(),
    };

    this.tasks.unshift(task); // Add to beginning
    this.taskInput.value = "";
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
    this.showToast("Task added successfully!");
  }

  toggleTask(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      task.completedAt = task.completed ? new Date() : null;
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
      this.showToast(task.completed ? "Task completed!" : "Task reopened");
    }
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
    this.showToast("Task deleted!");
  }

  clearCompleted() {
    if (!confirm("Are you sure you want to clear all completed tasks?")) return;

    this.tasks = this.tasks.filter((t) => !t.completed);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
    this.showToast("Completed tasks cleared!");
  }

  deleteAll() {
    if (
      !confirm(
        "Are you sure you want to delete ALL tasks? This cannot be undone!"
      )
    )
      return;

    this.tasks = [];
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
    this.showToast("All tasks deleted!");
  }

  getFilteredTasks() {
    switch (this.currentFilter) {
      case "active":
        return this.tasks.filter((t) => !t.completed);
      case "completed":
        return this.tasks.filter((t) => t.completed);
      case "high":
        return this.tasks.filter((t) => t.priority === "high");
      default:
        return this.tasks;
    }
  }

  renderTasks() {
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length === 0) {
      this.emptyState.style.display = "block";
      this.tasksList.innerHTML = "";
      this.tasksList.appendChild(this.emptyState);
      return;
    }

    this.emptyState.style.display = "none";

    const tasksHTML = filteredTasks
      .map(
        (task) => `
            <div class="task-item" data-id="${task.id}">
                <div class="task-checkbox ${task.completed ? "checked" : ""}" 
                     onclick="todoApp.toggleTask('${task.id}')">
                </div>
                <div class="task-content">
                    <div class="task-text ${task.completed ? "completed" : ""}">
                        ${this.escapeHTML(task.text)}
                    </div>
                    <div class="task-meta">
                        <span class="task-priority ${task.priority}">
                            ${task.priority}
                        </span>
                        <span>${this.formatDate(task.createdAt)}</span>
                        ${
                          task.completed
                            ? `<span>Completed: ${this.formatDate(
                                task.completedAt
                              )}</span>`
                            : ""
                        }
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-action-btn" onclick="todoApp.toggleTask('${
                      task.id
                    }')"
                            title="${task.completed ? "Reopen" : "Complete"}">
                        <i class="fas fa-${
                          task.completed ? "redo" : "check"
                        }"></i>
                    </button>
                    <button class="task-action-btn" onclick="todoApp.deleteTask('${
                      task.id
                    }')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `
      )
      .join("");

    this.tasksList.innerHTML = tasksHTML;
  }

  updateStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((t) => t.completed).length;
    const pending = total - completed;

    this.totalTasksEl.textContent = total;
    this.completedTasksEl.textContent = completed;
    this.pendingTasksEl.textContent = pending;
  }

  updateCreatedDate() {
    const savedDate = localStorage.getItem("smartTodoCreated");
    if (!savedDate) {
      const now = new Date();
      localStorage.setItem("smartTodoCreated", now.toISOString());
      this.createdDateEl.textContent = "Today";
    } else {
      const created = new Date(savedDate);
      const diff = Math.floor((new Date() - created) / (1000 * 60 * 60 * 24));

      if (diff === 0) {
        this.createdDateEl.textContent = "Today";
      } else if (diff === 1) {
        this.createdDateEl.textContent = "Yesterday";
      } else if (diff < 7) {
        this.createdDateEl.textContent = `${diff} days ago`;
      } else if (diff < 30) {
        const weeks = Math.floor(diff / 7);
        this.createdDateEl.textContent = `${weeks} ${
          weeks === 1 ? "week" : "weeks"
        } ago`;
      } else {
        const months = Math.floor(diff / 30);
        this.createdDateEl.textContent = `${months} ${
          months === 1 ? "month" : "months"
        } ago`;
      }
    }
  }

  exportTasks() {
    const data = {
      exportDate: new Date().toISOString(),
      totalTasks: this.tasks.length,
      tasks: this.tasks.map((task) => ({
        ...task,
        createdAt: task.createdAt.toISOString(),
        completedAt: task.completedAt ? task.completedAt.toISOString() : null,
      })),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `todo-export-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.showToast("Tasks exported successfully!");
  }

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("todoTheme", newTheme);

    const icon = this.themeToggle.querySelector("i");
    icon.className = newTheme === "dark" ? "fas fa-sun" : "fas fa-moon";

    this.showToast(`${newTheme === "dark" ? "Dark" : "Light"} mode activated`);
  }

  sortTasks() {
    // Toggle between different sort methods
    const sortMethod = this.sortTasksBtn.dataset.sort || "date";

    switch (sortMethod) {
      case "date":
        this.tasks.sort((a, b) => b.createdAt - a.createdAt);
        this.sortTasksBtn.dataset.sort = "priority";
        this.sortTasksBtn.innerHTML = '<i class="fas fa-sort-amount-down"></i>';
        break;
      case "priority":
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        this.tasks.sort(
          (a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]
        );
        this.sortTasksBtn.dataset.sort = "alphabetical";
        this.sortTasksBtn.innerHTML = '<i class="fas fa-sort-alpha-down"></i>';
        break;
      case "alphabetical":
        this.tasks.sort((a, b) => a.text.localeCompare(b.text));
        this.sortTasksBtn.dataset.sort = "date";
        this.sortTasksBtn.innerHTML =
          '<i class="fas fa-sort-numeric-down"></i>';
        break;
    }

    this.saveTasks();
    this.renderTasks();
    this.showToast(`Sorted by ${sortMethod}`);
  }

  showHelp() {
    this.helpModal.classList.add("show");
  }

  hideHelp() {
    this.helpModal.classList.remove("show");
  }

  showToast(message) {
    this.toast.querySelector(".toast-message").textContent = message;
    this.toast.classList.add("show");

    setTimeout(() => {
      this.toast.classList.remove("show");
    }, 3000);
  }

  formatDate(date) {
    if (!date) return "";

    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the app
let todoApp;

document.addEventListener("DOMContentLoaded", () => {
  // Set theme from localStorage
  const savedTheme = localStorage.getItem("todoTheme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);

  // Initialize app
  todoApp = new TodoApp();

  // Make app global for onclick handlers
  window.todoApp = todoApp;

  // Focus input on load
  document.getElementById("taskInput").focus();
});
