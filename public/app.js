const form = document.getElementById('student-form');
const rows = document.getElementById('rows');
const message = document.getElementById('message');
const search = document.getElementById('search');
const cancelButton = document.getElementById('cancel');

let editingId = null;

async function api(path, options = {}) {
  const response = await fetch(`/api/students${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await response.json();
  if (!response.ok) {
    const details = body.error.details?.map((d) => d.message).join(', ');
    throw new Error(details || body.error.message);
  }
  return body;
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? 'error' : 'ok';
}

function button(label, className, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.className = className;
  element.addEventListener('click', onClick);
  return element;
}

async function loadStudents() {
  try {
    const { data } = await api(`?search=${encodeURIComponent(search.value)}&limit=100`);
    rows.replaceChildren(
      ...data.map((student) => {
        const row = document.createElement('tr');
        for (const field of ['studentId', 'name', 'email', 'course', 'marks']) {
          // textContent (not innerHTML) prevents script injection
          row.insertCell().textContent = student[field];
        }
        row.insertCell().append(
          button('Edit', 'secondary', () => startEdit(student)),
          button('Delete', 'danger', () => removeStudent(student.studentId))
        );
        return row;
      })
    );
    if (!data.length) {
      const cell = rows.insertRow().insertCell();
      cell.colSpan = 6;
      cell.textContent = 'No students found';
    }
  } catch (error) {
    showMessage(error.message, true);
  }
}

function startEdit(student) {
  editingId = student.studentId;
  for (const field of ['studentId', 'name', 'email', 'course', 'marks']) {
    form.elements[field].value = student[field];
  }
  form.elements.studentId.readOnly = true;
  document.getElementById('form-title').textContent = `Edit ${editingId}`;
  document.getElementById('save').textContent = 'Update';
  cancelButton.hidden = false;
  form.elements.name.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  form.elements.studentId.readOnly = false;
  document.getElementById('form-title').textContent = 'Add student';
  document.getElementById('save').textContent = 'Create';
  cancelButton.hidden = true;
}

async function removeStudent(studentId) {
  if (!window.confirm(`Delete ${studentId}?`)) return;
  try {
    await api(`/${studentId}`, { method: 'DELETE' });
    if (editingId === studentId) resetForm();
    showMessage(`${studentId} deleted`);
    await loadStudents();
  } catch (error) {
    showMessage(error.message, true);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  values.marks = Number(values.marks);

  try {
    if (editingId) {
      await api(`/${editingId}`, { method: 'PUT', body: JSON.stringify(values) });
      showMessage(`${editingId} updated`);
    } else {
      const { data } = await api('', { method: 'POST', body: JSON.stringify(values) });
      showMessage(`${data.studentId} created`);
    }
    resetForm();
    await loadStudents();
  } catch (error) {
    showMessage(error.message, true);
  }
});

cancelButton.addEventListener('click', resetForm);

let searchTimer;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadStudents, 300);
});

loadStudents();
