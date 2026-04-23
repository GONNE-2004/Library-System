const pool = require('../config/db');

async function getAllBooks() {
  const [rows] = await pool.execute('SELECT * FROM books ORDER BY id DESC');
  return rows;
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

async function findBookById(id) {
  const [rows] = await pool.execute('SELECT * FROM books WHERE id = ?', [id]);
  return rows[0];
}

async function updateQuantity(connection, id, quantity) {
  await connection.execute('UPDATE books SET quantity = ? WHERE id = ?', [quantity, id]);
}

module.exports = {
  getAllBooks,
  createBook,
  updateBook,
  deleteBook,
  findBookById,
  updateQuantity,
};
