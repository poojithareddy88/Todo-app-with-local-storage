const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const clearAllBtn = document.getElementById("clearAllBtn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const categorySelect = document.getElementById("categorySelect");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filterBtns = document.querySelectorAll(".filter-btn");
const themeBtn = document.getElementById("themeBtn");
const modal = document.getElementById("modal");
const closeModal = document.querySelector(".close");
const saveEditBtn = document.getElementById("saveEditBtn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editingIndex = null;

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;
    
    document.getElementById("totalTasks").textContent = total;
    document.getElementById("activeTasks").textContent = active;
    document.getElementById("completedTasks").textContent = completed;
}

function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return "⚠️ Overdue";
    if (diffDays === 0) return "📅 Today";
    if (diffDays === 1) return "📅 Tomorrow";
    return `📅 ${date.toLocaleDateString()}`;
}

function sortTasks(tasksToSort) {
    const sorted = [...tasksToSort];
    const sortBy = sortSelect.value;
    
    if (sortBy === "priority") {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (sortBy === "category") {
        sorted.sort((a, b) => a.category.localeCompare(b.category));
    } else if (sortBy === "date") {
        sorted.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
    }
    
    return sorted;
}

function filterTasks() {
    let filtered = tasks;
    
    if (currentFilter === "active") {
        filtered = tasks.filter(t => !t.completed);
    } else if (currentFilter === "completed") {
        filtered = tasks.filter(t => t.completed);
    }
    
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(t => 
            t.text.toLowerCase().includes(searchTerm) ||
            t.category.toLowerCase().includes(searchTerm)
        );
    }
    
    return sortTasks(filtered);
}

function renderTasks() {
    taskList.innerHTML = "";
    const filtered = filterTasks();
    
    filtered.forEach((task, index) => {
        const originalIndex = tasks.indexOf(task);
        const li = document.createElement("li");
        li.className = `priority-${task.priority}`;
        if (task.completed) li.classList.add("completed");
        
        const taskContent = document.createElement("div");
        taskContent.className = "task-content";
        taskContent.onclick = () => toggleComplete(originalIndex);
        
        const taskText = document.createElement("div");
        taskText.className = "task-text";
        taskText.textContent = task.text;
        
        const taskMeta = document.createElement("div");
        taskMeta.className = "task-meta";
        
        const categoryBadge = document.createElement("span");
        categoryBadge.className = "task-badge";
        categoryBadge.textContent = task.category;
        
        taskMeta.appendChild(categoryBadge);
        
        if (task.dueDate) {
            const dateSpan = document.createElement("span");
            dateSpan.textContent = formatDate(task.dueDate);
            taskMeta.appendChild(dateSpan);
        }
        
        taskContent.appendChild(taskText);
        taskContent.appendChild(taskMeta);
        
        const buttonDiv = document.createElement("div");
        buttonDiv.className = "task-buttons";
        
        const editBtn = document.createElement("button");
        editBtn.textContent = "✏️ Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = (e) => {
            e.stopPropagation();
            openEditModal(originalIndex);
        };
        
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑️ Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            deleteTask(originalIndex);
        };
        
        buttonDiv.appendChild(editBtn);
        buttonDiv.appendChild(deleteBtn);
        
        li.appendChild(taskContent);
        li.appendChild(buttonDiv);
        taskList.appendChild(li);
    });
    
    updateStats();
    saveTasks();
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    
    tasks.push({
        text,
        category: categorySelect.value,
        priority: prioritySelect.value,
        dueDate: dueDateInput.value,
        completed: false,
        createdAt: new Date().toISOString()
    });
    
    taskInput.value = "";
    dueDateInput.value = "";
    renderTasks();
}

function deleteTask(index) {
    if (confirm("Delete this task?")) {
        tasks.splice(index, 1);
        renderTasks();
    }
}

function toggleComplete(index) {
    tasks[index].completed = !tasks[index].completed;
    renderTasks();
}

function openEditModal(index) {
    editingIndex = index;
    const task = tasks[index];
    
    document.getElementById("editTaskInput").value = task.text;
    document.getElementById("editCategorySelect").value = task.category;
    document.getElementById("editPrioritySelect").value = task.priority;
    document.getElementById("editDueDateInput").value = task.dueDate || "";
    
    modal.style.display = "block";
}

function closeEditModal() {
    modal.style.display = "none";
    editingIndex = null;
}

function saveEdit() {
    if (editingIndex === null) return;
    
    const text = document.getElementById("editTaskInput").value.trim();
    if (!text) return;
    
    tasks[editingIndex] = {
        ...tasks[editingIndex],
        text,
        category: document.getElementById("editCategorySelect").value,
        priority: document.getElementById("editPrioritySelect").value,
        dueDate: document.getElementById("editDueDateInput").value
    };
    
    closeEditModal();
    renderTasks();
}

function toggleTheme() {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("theme", isDark ? "dark" : "light");
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
});

clearAllBtn.addEventListener("click", () => {
    if (confirm("Clear all tasks?")) {
        tasks = [];
        renderTasks();
    }
});

clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(t => !t.completed);
    renderTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

searchInput.addEventListener("input", renderTasks);
sortSelect.addEventListener("change", renderTasks);
themeBtn.addEventListener("click", toggleTheme);
closeModal.addEventListener("click", closeEditModal);
saveEditBtn.addEventListener("click", saveEdit);

window.addEventListener("click", (e) => {
    if (e.target === modal) closeEditModal();
});

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeBtn.textContent = "☀️";
}

renderTasks();
