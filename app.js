let todos = JSON.parse(localStorage.getItem("todos")) || [];
let editingTodoId = null;

const todoList = document.querySelector('[data-list="todos"]');
const createForm = document.querySelector('[data-form="create"]');
const titleInput = document.getElementById("todoTitle");
const descInput = document.getElementById("todoDesc");
const emptyState = document.querySelector('[data-state="empty"]');
const submitBtn = document.getElementById("addTodo");

const statCount = document.querySelector('[data-stat="count"]');
const statDone = document.querySelector('[data-stat="done"]');
const statActive = document.querySelector('[data-stat="active"]');

function saveAndRender() {
  localStorage.setItem("todos", JSON.stringify(todos));
  renderTodos();
  updateStats();
}

function updateStats() {
  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const active = total - done;

  if (statCount) statCount.textContent = total;
  if (statDone) statDone.textContent = done;
  if (statActive) statActive.textContent = active;
}

function renderTodos() {
  todoList.innerHTML = "";

  if (todos.length === 0) {
    if (emptyState) emptyState.removeAttribute("hidden");
    return;
  } else {
    if (emptyState) emptyState.setAttribute("hidden", "true");
  }

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.completed ? "is-done" : ""}`;
    li.setAttribute("data-id", todo.id);

    li.innerHTML = `
      <button class="check ${todo.completed ? "is-checked" : ""}" type="button" data-action="toggle">
        <span class="check-icon" aria-hidden="true">${todo.completed ? "✓" : ""}</span>
      </button>

      <div class="todo-content">
        <div class="todo-top">
          <h3 class="todo-title">${todo.title}</h3>
          <span class="badge ${todo.completed ? "badge-done" : "badge-active"}">
            ${todo.completed ? "Completed" : "Active"}
          </span>
        </div>
        <p class="todo-desc">${todo.description || "Izoh yo'q"}</p>

        <div class="meta">
          <span class="meta-item"><span class="meta-label">ID:</span> <span class="meta-value">${todo.id}</span></span>
          <span class="meta-item"><span class="meta-label">Created:</span> <span class="meta-value">${todo.createdAt}</span></span>
        </div>
      </div>

      <div class="todo-actions">
        <button class="icon-btn" type="button" title="Edit" data-action="edit">✎</button>
        <button class="icon-btn danger" type="button" title="Delete" data-action="delete">🗑</button>
      </div>
    `;
    todoList.appendChild(li);
  });
}

createForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const desc = descInput.value.trim();

  if (!title) return alert("Iltimos, sarlavha kiriting!");

  if (editingTodoId) {
    todos = todos.map((todo) => {
      if (todo.id === editingTodoId) {
        return {
          ...todo,
          title: title,
          description: desc,
        };
      }
      return todo;
    });

    editingTodoId = null;
    submitBtn.textContent = "Add";
  } else {
    const newTodo = {
      id: Date.now().toString(),
      title: title,
      description: desc,
      completed: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    todos.push(newTodo);
  }

  createForm.reset();
  saveAndRender();
});

todoList.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const todoItem = btn.closest(".todo-item");
  const id = todoItem.dataset.id;
  const action = btn.dataset.action;

  if (action === "delete") {
    if (confirm("Ushbu vazifani o'chirishni xohlaysizmi?")) {
      todos = todos.filter((todo) => todo.id !== id);
      if (editingTodoId === id) {
        editingTodoId = null;
        submitBtn.textContent = "Add";
        createForm.reset();
      }
      saveAndRender();
    }
  } else if (action === "toggle") {
    todos = todos.map((todo) => {
      if (todo.id === id) {
        return { ...todo, completed: !todo.completed };
      }
      return todo;
    });
    saveAndRender();
  } else if (action === "edit") {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    editingTodoId = id;
    titleInput.value = todo.title;
    descInput.value = todo.description;

    submitBtn.textContent = "Save Changes";
    titleInput.focus();
  }
});

const refreshBtn = document.querySelector('[data-action="refresh"]');
if (refreshBtn) {
  refreshBtn.addEventListener("click", () => {
    saveAndRender();
  });
}

createForm.addEventListener("reset", () => {
  editingTodoId = null;
  submitBtn.textContent = "Add";
});

document.addEventListener("DOMContentLoaded", () => {
  saveAndRender();
});
