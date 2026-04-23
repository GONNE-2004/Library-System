const { pool } = require('../config/db');

async function getAllBooks() {
  const [rows] = await pool.execute('SELECT * FROM books ORDER BY id DESC');
  return rows;
}

async function getBookByIdForUpdate(connection, id) {
  const [rows] = await connection.execute('SELECT * FROM books WHERE id = ? FOR UPDATE', [id]);
  return rows[0];
}

async function decrementQuantity(connection, id) {
  await connection.execute('UPDATE books SET quantity = quantity - 1 WHERE id = ?', [id]);
}

async function incrementQuantity(connection, id) {
  await connection.execute('UPDATE books SET quantity = quantity + 1 WHERE id = ?', [id]);
}

async function createBook(title, author, quantity) {
  const [result] = await pool.execute(
    'INSERT INTO books (title, author, quantity) VALUES (?, ?, ?)',
    [title, author, quantity]
  );

  return result.insertId;
}

async function updateBook(id, title, author, quantity) {
  const [result] = await pool.execute(
    'UPDATE books SET title = ?, author = ?, quantity = ? WHERE id = ?',
    [title, author, quantity, id]
  );

  return result.affectedRows;
}

async function deleteBook(id) {
  const [result] = await pool.execute('DELETE FROM books WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  getAllBooks,
  getBookByIdForUpdate,
  createBook,
  updateBook,
  deleteBook,
  decrementQuantity,
  incrementQuantity,
};
