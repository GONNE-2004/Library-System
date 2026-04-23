const messageEl = document.getElementById('message');
const bookList = document.getElementById('bookList');
const myBooks = document.getElementById('myBooks');
const welcome = document.getElementById('welcome');
const adminPanel = document.getElementById('adminPanel');
const bookForm = document.getElementById('bookForm');
const logoutBtn = document.getElementById('logoutBtn');

const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
  window.location.href = '/login.html';
}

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

async function loadBooks() {
  const response = await fetch('/books');
  const data = await response.json();

  if (!response.ok) {
    showMessage(data.message || 'Failed to load books', true);
    return;
  }

  bookList.innerHTML = '';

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
      const editBtn = document.createElement('button');
      editBtn.className = 'secondary';
      editBtn.textContent = 'Quick +1 Qty';
      editBtn.onclick = () => updateBook(book);
      actions.appendChild(editBtn);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'danger';
      deleteBtn.textContent = 'Delete';
      deleteBtn.onclick = () => deleteBook(book.id);
      actions.appendChild(deleteBtn);
    }

    bookList.appendChild(card);
  });
}

async function loadMyBooks() {
  const response = await fetch('/my-books', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    showMessage(data.message || 'Failed to load borrowed books', true);
    return;
  }

  myBooks.innerHTML = '';

  data.books.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card';

    const isBorrowed = item.status === 'borrowed';

    card.innerHTML = `
      <h3>${item.title}</h3>
      <p>Author: ${item.author}</p>
      <p>Status: ${item.status}</p>
      <p>Borrow Date: ${new Date(item.borrow_date).toLocaleString()}</p>
    `;

    if (isBorrowed) {
      const returnBtn = document.createElement('button');
      returnBtn.className = 'secondary';
      returnBtn.textContent = 'Return';
      returnBtn.onclick = () => returnBook(item.book_id);
      card.appendChild(returnBtn);
    }

    myBooks.appendChild(card);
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

  showMessage(data.message || 'Borrowed successfully');
  await refreshData();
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

  showMessage(data.message || 'Returned successfully');
  await refreshData();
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

  showMessage('Book quantity increased by 1');
  await refreshData();
}

async function deleteBook(bookId) {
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

  showMessage('Book deleted successfully');
  await refreshData();
}

async function refreshData() {
  await loadBooks();
  await loadMyBooks();
}

if (user.role === 'admin') {
  adminPanel.style.display = 'block';
}

welcome.textContent = `Welcome ${user.name || 'User'} (${user.role || 'user'})`;

bookForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const title = document.getElementById('title').value;
  const author = document.getElementById('author').value;
  const quantity = Number(document.getElementById('quantity').value);

  const response = await fetch('/books', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ title, author, quantity }),
  });

  const data = await response.json();
  if (!response.ok) {
    showMessage(data.message || 'Add book failed', true);
    return;
  }

  showMessage('Book added successfully');
  bookForm.reset();
  await refreshData();
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
});

refreshData();
