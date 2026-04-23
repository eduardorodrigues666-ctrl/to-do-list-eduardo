const form = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const prioritySelect = document.querySelector("#priority-select");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");
const taskTemplate = document.querySelector("#task-template");

const storageKey = "atividade-todo-list";
let tasks = loadTasks();

renderTasks();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = taskInput.value.trim();
  const priority = prioritySelect.value;

  if (!description) {
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    description,
    priority,
    completed: false
  });

  persistTasks();
  renderTasks();
  form.reset();
  prioritySelect.value = "Média";
  taskInput.focus();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest(".toggle-button");

  if (!button) {
    return;
  }

  const { id } = button.dataset;
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );

  persistTasks();
  renderTasks();
});

function loadTasks() {
  const savedTasks = localStorage.getItem(storageKey);

  if (!savedTasks) {
    return [
      {
        id: crypto.randomUUID(),
        description: "Ler o enunciado da atividade",
        priority: "Alta",
        completed: true
      },
      {
        id: crypto.randomUUID(),
        description: "Montar a To-Do List em HTML, CSS e JavaScript",
        priority: "Alta",
        completed: false
      },
      {
        id: crypto.randomUUID(),
        description: "Preparar os arquivos para enviar ao GitHub",
        priority: "Média",
        completed: false
      }
    ];
  }

  return JSON.parse(savedTasks);
}

function persistTasks() {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task) => {
    const taskNode = taskTemplate.content.cloneNode(true);
    const item = taskNode.querySelector(".task-item");
    const toggleButton = taskNode.querySelector(".toggle-button");
    const title = taskNode.querySelector(".task-title");
    const priority = taskNode.querySelector(".priority-pill");
    const status = taskNode.querySelector(".task-status");

    title.textContent = task.description;
    priority.textContent = `Prioridade ${task.priority}`;
    priority.dataset.priority = task.priority;
    status.textContent = task.completed ? "Concluída" : "Pendente";
    toggleButton.dataset.id = task.id;
    toggleButton.setAttribute(
      "aria-label",
      task.completed ? "Marcar tarefa como pendente" : "Marcar tarefa como concluída"
    );

    if (task.completed) {
      item.classList.add("completed");
    }

    taskList.appendChild(taskNode);
  });

  updateSummary();
  emptyState.classList.toggle("hidden", tasks.length > 0);
}

function updateSummary() {
  const completedTotal = tasks.filter((task) => task.completed).length;
  const pendingTotal = tasks.length - completedTotal;

  pendingCount.textContent = `${pendingTotal} pendentes`;
  completedCount.textContent = `${completedTotal} concluídas`;
}
