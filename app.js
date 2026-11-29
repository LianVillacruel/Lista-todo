let tasks = []; // all tasks list

// Function to Display tasks
function displayTasks() {
  let htmlList = "";
  for (let i = 0; i < tasks.length; i++) {
    htmlList +=
      "<li class='task-item " +
      (tasks[i].completed ? "completed" : "") +
      "'>" +
      "<div class='task-content'>" +
      "<span class='task-name'>" +
      tasks[i].name +
      "</span>" +
      "<span class='task-date'>" +
      tasks[i].createdAt.toLocaleString() +
      "</span>" +
      "</div>" +
      "<div class='task-actions'>" +
      "<button class='completeTask-btn' onclick='completeTask(" +
      i +
      ")'>" +
      (tasks[i].completed ? "Undo" : "Done") +
      "</button>" +
      "<button class='removeTask-btn' onclick='removeTask(" +
      i +
      ")'>&times;</button>" +
      "</div>" +
      "</li>";
  }
  document.getElementById("list").innerHTML = htmlList;
}

// Add tasks
let taskInput = document.getElementById("task");

function addTask() {
  let text = taskInput.value;

  if (text == "") {
    alert("Please input tasks.");
    return;
  }

  // obejct to return name and timestamp
  const task = {
    name: text,
    createdAt: new Date().toLocaleString("en-PH"),
    completed: false,
  };

  tasks.unshift(task);
  taskInput.value = "";
  saveTasks();
  displayTasks();
  alert("Saved!");
}
taskInput.addEventListener("keydown", function (event) {
  if (event.key == "Enter") {
    addTask();
  }
});

// Function to Save tasks
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Function to Load tasks
function loadTasks() {
  let saved = localStorage.getItem("tasks");
  if (saved !== null) {
    tasks = JSON.parse(saved);
  }
}

// Function to Clear all tasks
function clearAll() {
  tasks = [];
  saveTasks();
  displayTasks();
}

// Function to Remove a task
function removeTask(i) {
  tasks.splice(i, 1);
  saveTasks();
  displayTasks();
}

// mark as done
function completeTask(i) {
  tasks[i].completed = !tasks[i].completed;
  displayTasks();
}

// Load and display tasks when page loads
loadTasks();
displayTasks();
