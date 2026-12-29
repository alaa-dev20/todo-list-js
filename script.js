const list = document.getElementById("list");
const listcont = document.getElementById("list-cont");
const filter = document.getElementById("task-filter");
filter.addEventListener("change", updateList);
const storageKey = "todo-tasks";
list.addEventListener("input", () => list.setCustomValidity(""));

function renderTask(text, completed = false) {
    const item = document.createElement("li");
    item.classList.toggle("checked", completed);

    const label = document.createElement("label");
    label.className = "task-label";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = completed;
    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = text;
    label.append(checkbox, title);
    item.appendChild(label);

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "task-edit";
    edit.setAttribute("aria-label", "Modifier la tâche : " + text);
    edit.textContent = "✎";
    item.appendChild(edit);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.setAttribute("aria-label", "Supprimer la tâche : " + text);
    remove.textContent = "\u00d7";
    item.appendChild(remove);
    listcont.appendChild(item);
}

document.getElementById("task-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = list.value.trim();
    if (!text) {
        list.setCustomValidity("Saisissez au moins un caractère visible.");
        list.reportValidity();
        return;
    }

    renderTask(text);
    if (filter.value === "done") filter.value = "pending";
    saveTasks();
    list.value = "";
    list.focus();
});

listcont.addEventListener("change", (event) => {
    if (!event.target.matches('.task-label input[type="checkbox"]')) return;
    const item = event.target.closest("li");
    item.classList.toggle("checked", event.target.checked);
    saveTasks();
    if (item.hidden) filter.focus();
});

listcont.addEventListener("click", (event) => {
    if (!event.target.matches("button")) return;
    const item = event.target.closest("li");
    if (event.target.matches(".task-edit")) {
        editing = item;
        editInput.value = item.querySelector(".task-title").textContent;
        editInput.setCustomValidity("");
        editDialog.showModal();
        editInput.select();
        return;
    }
    const adjacent = [...listcont.children].filter((row) => !row.hidden);
    const index = adjacent.indexOf(item);
    const next = adjacent[index + 1] ?? adjacent[index - 1];
    item.remove();
    saveTasks();
    (next?.querySelector('.task-label input') ?? list).focus();
});

const editDialog = document.getElementById("edit-task");
const editInput = document.getElementById("edit-title");
let editing = null;

document.getElementById("cancel-edit").addEventListener("click", () => editDialog.close());
editDialog.addEventListener("close", () => { editing = null; });
editInput.addEventListener("input", () => editInput.setCustomValidity(""));
document.getElementById("edit-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const next = editInput.value.trim();
    if (!next) {
        editInput.setCustomValidity("Saisissez au moins un caractère visible.");
        editInput.reportValidity();
        return;
    }
    if (!editing) return;
    editing.querySelector(".task-title").textContent = next;
    editing.querySelector(".task-edit").setAttribute("aria-label", "Modifier la tâche : " + next);
    editing.querySelector(".task-delete").setAttribute("aria-label", "Supprimer la tâche : " + next);
    saveTasks();
    editDialog.close();
});

const clearCompleted = document.getElementById("clear-completed");
clearCompleted.addEventListener("click", () => {
    const done = listcont.querySelectorAll("li.checked");
    if (!done.length || !window.confirm("Supprimer toutes les tâches terminées ?")) return;
    done.forEach((row) => row.remove());
    saveTasks();
    filter.focus();
});

function updateList() {
    const rows = [...listcont.children];
    const pending = rows.filter((row) => !row.classList.contains("checked")).length;
    clearCompleted.disabled = pending === rows.length;
    document.getElementById("task-count").textContent = `${pending} ${pending <= 1 ? "tâche à faire" : "tâches à faire"} sur ${rows.length}`;
    for (const row of rows) {
        const done = row.classList.contains("checked");
        row.hidden = filter.value === "pending" && done || filter.value === "done" && !done;
    }
    const empty = document.getElementById("empty-tasks");
    empty.hidden = rows.some((row) => !row.hidden);
    empty.textContent = rows.length ? "Aucune tâche pour ce filtre." : "Aucune tâche. Ajoutez la première ci-dessus.";
}

function saveTasks() {
    updateList();
    const tasks = Array.from(listcont.children, (item) => ({
        text: item.querySelector(".task-title").textContent,
        completed: item.classList.contains("checked"),
    }));
    const warning = document.getElementById("storage-warning");
    try {
        localStorage.setItem(storageKey, JSON.stringify(tasks));
        warning.hidden = true;
    } catch {
        warning.hidden = false;
    }
}

function restoreTasks() {
    let saved;
    let legacy;
    try {
        saved = localStorage.getItem(storageKey);
        if (saved === null) legacy = localStorage.getItem("data");
    } catch {
        document.getElementById("storage-warning").hidden = false;
        return;
    }
    if (saved !== null) {
        try {
            const tasks = JSON.parse(saved);
            if (Array.isArray(tasks)) {
                for (const task of tasks) {
                    if (typeof task?.text === "string") {
                        renderTask(task.text, task.completed === true);
                    }
                }
            }
        } catch (error) {
            if (!(error instanceof SyntaxError)) throw error;
        }
        return;
    }

    if (!legacy) return;

    // Read legacy markup in an inert template and restore only its text.
    const template = document.createElement("template");
    template.innerHTML = legacy;
    for (const item of template.content.querySelectorAll("li")) {
        if (item.lastElementChild?.tagName === "SPAN" && item.lastElementChild.textContent === "\u00d7") {
            item.lastElementChild.remove();
        }
        if (item.textContent.trim()) {
            renderTask(item.textContent, item.classList.contains("checked"));
        }
    }
    saveTasks();
}

restoreTasks();
updateList();
