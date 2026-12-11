const STORAGE_KEY = "taskflow.tasks.v1";
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const message = document.getElementById("form-message");
const filterButtons = document.querySelectorAll(".filter");
let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function visibleTasks() {
  if (currentFilter === "active") return tasks.filter(task => !task.completed);
  if (currentFilter === "completed") return tasks.filter(task => task.completed);
  return tasks;
}

function render() {
  list.innerHTML = "";
  const shown = visibleTasks();
  emptyState.hidden = shown.length > 0;

  shown.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "icon-btn";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editTask(task.id));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-btn delete-btn";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteTask(task.id));

    actions.append(edit, remove);
    item.append(checkbox, text, actions);
    list.append(item);
  });

  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("all-count").textContent = tasks.length;
  document.getElementById("active-count").textContent = tasks.length - completed;
  document.getElementById("completed-count").textContent = completed;
  document.getElementById("progress-label").textContent =
    `${tasks.length} task${tasks.length === 1 ? "" : "s"} · ${completed} completed`;

  filterButtons.forEach(button => {
    const active = button.dataset.filter === currentFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    message.textContent = "Please enter a task.";
    return;
  }
  tasks.unshift({ id: makeId(), text, completed: false, createdAt: Date.now() });
  saveTasks();
  input.value = "";
  message.textContent = "Task added.";
  currentFilter = "all";
  render();
  input.focus();
});

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  render();
}

function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  const updated = window.prompt("Edit your task:", task.text);
  if (updated === null) return;
  const text = updated.trim();
  if (!text) {
    window.alert("Task cannot be empty. Use Delete if you want to remove it.");
    return;
  }
  tasks = tasks.map(item => item.id === id ? { ...item, text } : item);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

document.getElementById("clear-completed").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
});

render();
