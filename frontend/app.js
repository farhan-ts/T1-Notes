// 1. Grab the pieces of the page we need to work with
const form = document.getElementById("note-form");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-btn");
const message = document.getElementById("message");
const list = document.getElementById("notes");

// 2. Remember which note we are editing (null = adding a new one)
let editingId = null;

// 3. Ask the backend for all notes and show them
async function loadNotes() {
  message.textContent = "Loading...";
  try {
    const res = await fetch(`${API_URL}/notes`);
    if (!res.ok) throw new Error(`Server replied ${res.status}`);
    const notes = await res.json();
    showNotes(notes);
    message.textContent = notes.length === 0 ? "No notes yet." : "";
  } catch (err) {
    message.textContent = `Could not load notes: ${err.message}`;
  }
}

// 4. Draw the list of notes on the page
function showNotes(notes) {
  list.innerHTML = "";

  for (const note of notes) {
    const item = document.createElement("li");

    const title = document.createElement("h3");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content || "";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = () => startEditing(note);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = () => deleteNote(note.id);

    item.append(title, content, editBtn, deleteBtn);
    list.append(item);
  }
}

// 5. When the form is submitted: add a new note, or save the edited one
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const note = {
    title: titleInput.value,
    content: contentInput.value,
  };

  const url = editingId ? `${API_URL}/notes/${editingId}` : `${API_URL}/notes`;
  const method = editingId ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    if (!res.ok) throw new Error(`Server replied ${res.status}`);
    stopEditing();
    loadNotes();
  } catch (err) {
    message.textContent = `Could not save: ${err.message}`;
  }
});

// 6. Delete a note
async function deleteNote(id) {
  if (!confirm("Delete this note?")) return;
  try {
    const res = await fetch(`${API_URL}/notes/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Server replied ${res.status}`);
    loadNotes();
  } catch (err) {
    message.textContent = `Could not delete: ${err.message}`;
  }
}

// 7. Switch the form into "edit" mode
function startEditing(note) {
  editingId = note.id;
  titleInput.value = note.title;
  contentInput.value = note.content || "";
  saveBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
}

// 8. Switch the form back into "add" mode
function stopEditing() {
  editingId = null;
  form.reset();
  saveBtn.textContent = "Add note";
  cancelBtn.hidden = true;
}

cancelBtn.onclick = stopEditing;

// 9. Load the notes as soon as the page opens
loadNotes();
