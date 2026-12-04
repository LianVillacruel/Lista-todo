let tasks = []; // all tasks list

let currentMainBtnState = "add";
let editingIndex = null;

let currentFilter = "all";

const mainBtn = document.getElementById("main_btn");

// Dashboard greeting and Philippine clock
function updateDashboardClock() {
  const now = new Date();

  const welcomeMessage = document.getElementById("welcomeMessage");
  const currentTime = document.getElementById("currentTime");
  const currentDate = document.getElementById("currentDate");

  // Get the current hour in Philippine time
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hourCycle: "h23",
    }).format(now),
  );

  // Determine the greeting
  let greeting;

  if (hour >= 5 && hour < 12) {
    greeting = "Magandang umaga!";
  } else if (hour >= 12 && hour < 18) {
    greeting = "Magandang hapon!";
  } else {
    greeting = "Magandang gabi!";
  }

  // Format the time
  const time = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);

  // Format the date
  const date = new Intl.DateTimeFormat("fil-PH", {
    timeZone: "Asia/Manila",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(now);

  welcomeMessage.textContent = greeting;
  currentTime.textContent = time;
  currentDate.textContent = date.toUpperCase();
}

// Update immediately when the page loads
updateDashboardClock();

// Keep the clock updated every second
setInterval(updateDashboardClock, 1000);

// Function to Display tasks
function displayTasks(taskList = tasks) {
  let htmlList = "";

  for (let i = 0; i < taskList.length; i++) {
    htmlList +=
      "<li class='task-item " +
      (taskList[i].completed ? "completed" : "") +
      "'>" +
      "<div class='task-content'>" +
      "<span class='task-name'>" +
      taskList[i].name +
      "</span>" +
      "<span class='task-date'>" +
      taskList[i].createdAt.toLocaleString() +
      "</span>" +
      "</div>" +
      "<div class='task-actions'>" +
      "<button class='editTask-btn' " +
      (taskList[i].completed ? "style='display:none;' disabled" : "") +
      " onclick='editTask(" +
      i +
      ")' aria-label='Edit task' title='Edit task'>" +
      "<svg viewBox='0 0 24 24' aria-hidden='true'>" +
      "<path d='M12 20h9' />" +
      "<path d='M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z' />" +
      "</svg>" +
      "</button>" +
      "<button class='completeTask-btn' onclick='completeTask(" +
      i +
      ")'>" +
      (taskList[i].completed ? "Undo" : "Mark as Done") +
      "</button>" +
      "<button class='removeTask-btn' onclick='removeTask(" +
      i +
      ")'>&times;</button>" +
      "</div>" +
      "</li>";
  }

  displayCountMessage();

  document.getElementById("list").innerHTML = htmlList;
}

// Filter tasks
const filterBtns = document.querySelectorAll(".filter-btn");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;

    filterTasks(filter);

    // Update active filter button
    filterBtns.forEach((button) => {
      button.classList.remove("active");
    });

    btn.classList.add("active");
  });
});

function filterTasks(filter) {
  currentFilter = filter;

  let filteredTasks = tasks;

  if (filter === "working") {
    filteredTasks = tasks.filter((task) => !task.completed);
  } else if (filter === "done") {
    filteredTasks = tasks.filter((task) => task.completed);
  }

  displayTasks(filteredTasks);
}

function refreshTasks() {
  filterTasks(currentFilter);
}

// Add tasks
let taskInput = document.getElementById("task");

function addTask() {
  let text = taskInput.value;

  if (currentMainBtnState == "add") {
    if (text == "") {
      taskInput.blur(); // Hide mobile keyboard
      showNotification("failed", "Pakilagay ang iyong gawain.");
      return;
    }

    taskInput.blur(); // Hide mobile keyboard

    // obejct to store name and timestamp in the array
    const task = {
      name: text,
      createdAt: new Date().toLocaleString("en-PH"),
      completed: false,
    };

    tasks.unshift(task);
    taskInput.value = "";
    saveTasks();
    displayTasks();
    showNotification("success", "Naitala na ang iyong gawain!.");

    updateClearButton();
  }

  if (currentMainBtnState == "edit") {
    let newValue = taskInput.value.trim();

    if (newValue == "") {
      showNotification("failed", "Pakilagay ang iyong gawain.");
      return;
    }

    // pass the editing index from editing function
    tasks[editingIndex].name = newValue;

    currentMainBtnState = "add";
    editingIndex = null;

    // back to default button state
    mainBtn.innerHTML = " Magdagdag + ";
    taskInput.value = "";

    saveTasks();
    displayTasks();

    showNotification("success", "Matagumpay na na-update ang gawain.");
    updateClearButton();
  }

  refreshTasks();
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
  if (tasks.length == 0) {
    showNotification("error", "Wala pang nakatalang gawain.");
  } else {
    tasks = [];
    saveTasks();
    showNotification("success", "Nabura na ang lahat ng gawain!");
    displayTasks();
  }

  updateClearButton();
  refreshTasks();
}

// Function to Remove a task
function removeTask(i) {
  tasks.splice(i, 1);
  saveTasks();
  displayTasks();
  updateClearButton();

  showNotification(
    "success",
    "Matagumpay na naalis ang gawain sa iyong listahan.",
  );

  refreshTasks();
}
// Deleting all tasks using modal for confirmation
const deleteModal = document.getElementById("deleteModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");

const clearBtn = document.getElementById("clearAll_btn");

// Open modal
clearBtn.addEventListener("click", () => {
  deleteModal.style.display = "flex";
});

// Close modal
cancelDelete.addEventListener("click", () => {
  deleteModal.style.display = "none";
});

// Confirm deletion
confirmDelete.addEventListener("click", () => {
  clearAll();
  deleteModal.style.display = "none";
});

// mark as done
function completeTask(i) {
  tasks[i].completed = !tasks[i].completed;
  saveTasks(); // update localStorage

  // notify only if the task is finished
  if (tasks[i].completed) {
    showNotification("success", "Mahusay! Natapos mo na ang gawain!");
  }

  displayTasks();
}

function editTask(i) {
  // pass the old value to the input text box
  let oldValue = tasks[i].name;
  taskInput.value = oldValue;

  currentMainBtnState = "edit";
  editingIndex = i;

  mainBtn.innerHTML = "Baguhin";

  // remove the function of the action button of the editing task
  const taskItem = document.querySelectorAll(".task-item")[i];

  taskItem.querySelectorAll("button").forEach((btn) => {
    btn.disabled = true;
  });

  taskItem.querySelector(".task-actions").style.display = "none";

  refreshTasks();
}

// Modal notification
let notificationTimeout;

function showNotification(status, message) {
  const notification = document.getElementById("notification");
  const title = document.getElementById("notificationTitle");
  const messageText = document.getElementById("notificationMessage");
  const indicator = document.getElementById("notificationIndicator");

  // Clear previous timeout
  clearTimeout(notificationTimeout);

  // Update message
  messageText.textContent = message;

  if (status === "success") {
    title.textContent = "Tagumpay!";
    indicator.textContent = "✓";
    notification.classList.remove("error");
  } else {
    title.textContent = "May problema!";
    indicator.textContent = "!";
    notification.classList.add("error");
  }

  // Show notification
  notification.classList.add("show");

  // Automatically hide after 3 seconds
  notificationTimeout = setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

// Display total count of list

function displayCountMessage() {
  const countOutput = document.getElementById("list_count");

  const totalTasks = tasks.length;

  const workingTasks = tasks.filter((task) => !task.completed).length;

  const doneTasks = tasks.filter((task) => task.completed).length;

  document.getElementById("allCount").textContent = totalTasks;
  document.getElementById("workingCount").textContent = workingTasks;
  document.getElementById("doneCount").textContent = doneTasks;

  countOutput.innerHTML = totalTasks === 0 ? "Walang nakatalang gawain." : "";
}

// Hide Clear all button when no task on the list
function updateClearButton() {
  const clearAll_btn = document.getElementById("clearAll_btn");
  if (tasks.length === 0) {
    clearAll_btn.style.display = "none";
  } else {
    clearAll_btn.style.display = "block";
  }
}

// Load and display tasks when page loads

// event listener for main action button
mainBtn.addEventListener("click", addTask);

loadTasks();
displayTasks();
updateClearButton();
