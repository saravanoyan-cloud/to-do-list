const taskInput = document.querySelector("#taskInput");
const addBtn = document.querySelector("#addBtn");
const taskList = document.querySelector("#taskList");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function sortTasks() {
  tasks.sort(function (a, b) {
    return a.done - b.done;
  });
}

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  sortTasks();
  saveTasks();
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach(function (task, index) {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;

    const span = document.createElement("span");
    span.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    checkbox.addEventListener("change", function () {
      toggleTask(index);
    });

    span.addEventListener("click", function () {
      toggleTask(index);
    });

    deleteBtn.addEventListener("click", function () {
      li.classList.add("animate");

      li.addEventListener("animationend", function () {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });
    });


    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return;

  tasks.push({ text: text, done: false });
  sortTasks();
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") addTask();
});

renderTasks();

// ---------- Background changer ----------

const bgColor = document.querySelector("#bgColor");
const presets = document.querySelectorAll(".preset");
const bgImage = document.querySelector("#bgImage");
const removeBg = document.querySelector("#removeBg");

function setBackground(color) {
  document.body.style.background = color;
  bgColor.value = color;
  localStorage.setItem("bg", color);
  localStorage.removeItem("bgImage");
}

function applyImage(dataUrl) {
  document.body.style.background =
    'url("' + dataUrl + '") center / cover no-repeat fixed';
}

bgColor.addEventListener("input", function () {
  setBackground(bgColor.value);
});

presets.forEach(function (btn) {
  btn.addEventListener("click", function () {
    setBackground(btn.dataset.color);
  });
});

bgImage.addEventListener("change", function () {
  const file = bgImage.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function () {
    const img = new Image();

    img.onload = function () {
      const maxSize = 1600;
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));

      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      applyImage(dataUrl);

      try {
        localStorage.setItem("bgImage", dataUrl);
      } catch (error) {
        alert("Image is too big to save. It will disappear after refresh.");
      }
    };

    img.src = reader.result;
  };

  reader.readAsDataURL(file);
  bgImage.value = "";
});

removeBg.addEventListener("click", function () {
  setBackground(bgColor.value);
});

const savedImage = localStorage.getItem("bgImage");
const savedBg = localStorage.getItem("bg");

if (savedImage) {
  applyImage(savedImage);
} else if (savedBg) {
  setBackground(savedBg);
}