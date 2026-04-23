const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
  window.location.href = '/login.html';
}

const welcomeEl = document.getElementById('welcome');
const messageEl = document.getElementById('message');
const booksEl = document.getElementById('books');
const myBooksEl = document.getElementById('myBooks');
const bookForm = document.getElementById('bookForm');
const logoutBtn = document.getElementById('logoutBtn');
const adminPanel = document.getElementById('adminPanel');

welcomeEl.textContent = `Welcome ${user.name || 'User'} (${user.role || 'user'})`;

function showMessage(text, isError = false) {
  messageEl.className = isError ? 'note error' : 'note';
  messageEl.textContent = text;
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function fetchBooks() {
  const response = await fetch('/books');
  const data = await response.json();

  if (!response.ok) {
    showMessage(data.message || 'Could not load books', true);
    return;
  }

  booksEl.innerHTML = '';

  data.books.forEach((book) => {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `
      <h3>${book.title}</h3>
      <p>Author: ${book.author}</p>
      <p>Quantity: ${book.quantity}</p>
      <div class="row" id="actions-${book.id}"></div>
    `;

    const actions = card.querySelector(`#actions-${book.id}`);

    const borrowBtn = document.createElement('button');
    borrowBtn.textContent = 'Borrow';
    borrowBtn.onclick = () => borrowBook(book.id);
    actions.appendChild(borrowBtn);

    if (user.role === 'admin') {
      const updateBtn = document.createElement('button');
      updateBtn.className = 'secondary';
      updateBtn.textContent = 'Update Qty +1';
      updateBtn.onclick = () => updateBook(book);
      actions.appendChild(updateBtn);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'danger';
      deleteBtn.textContent = 'Delete';
      deleteBtn.onclick = () => removeBook(book.id);
      actions.appendChild(deleteBtn);
    }

    booksEl.appendChild(card);
  });
}

async function fetchMyBooks() {
  const response = await fetch('/my-books', {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Could not load my books', true);
    return;
  }

  myBooksEl.innerHTML = '';

  data.books.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${item.title}</h3>
      <p>Status: ${item.status}</p>
      <p>Borrow Date: ${new Date(item.borrow_date).toLocaleString()}</p>
    `;

    if (item.status === 'borrowed') {
      const returnBtn = document.createElement('button');
      returnBtn.className = 'secondary';
      returnBtn.textContent = 'Return';
      returnBtn.onclick = () => returnBook(item.book_id);
      card.appendChild(returnBtn);
    }

    myBooksEl.appendChild(card);
  });
}

async function borrowBook(bookId) {
  const response = await fetch('/borrow', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ book_id: bookId }),
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Borrow failed', true);
    return;
  }

  showMessage('Borrowed successfully');
  await refresh();
}

async function returnBook(bookId) {
  const response = await fetch('/return', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ book_id: bookId }),
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Return failed', true);
    return;
  }

  showMessage('Returned successfully');
  await refresh();
}

async function removeBook(bookId) {
  const response = await fetch(`/books/${bookId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Delete failed', true);
    return;
  }

  showMessage('Book deleted');
  await refresh();
}

async function updateBook(book) {
  const response = await fetch(`/books/${book.id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({
      title: book.title,
      author: book.author,
      quantity: Number(book.quantity) + 1,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Update failed', true);
    return;
  }

  showMessage('Book updated');
  await refresh();
}

bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    title: document.getElementById('title').value,
    author: document.getElementById('author').value,
    quantity: Number(document.getElementById('quantity').value),
  };

  const response = await fetch('/books', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Create failed', true);
    return;
  }

  bookForm.reset();
  showMessage('Book created');
  await refresh();
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
});

async function refresh() {
  await fetchBooks();
  await fetchMyBooks();
}

if (user.role === 'admin') {
  adminPanel.style.display = 'block';
}

refresh();
