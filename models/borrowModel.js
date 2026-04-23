const pool = require('../config/db');

async function createBorrowRecord(connection, userId, bookId) {
  const [result] = await connection.execute(
    'INSERT INTO borrow (user_id, book_id, borrow_date, status) VALUES (?, ?, NOW(), ?)',
    [userId, bookId, 'borrowed']
  );

  return result.insertId;
}

async function findActiveBorrow(connection, userId, bookId) {
  const [rows] = await connection.execute(
    'SELECT * FROM borrow WHERE user_id = ? AND book_id = ? AND status = ?',
    [userId, bookId, 'borrowed']
  );

  return rows[0];
}

async function markAsReturned(connection, borrowId) {
  await connection.execute(
    'UPDATE borrow SET return_date = NOW(), status = ? WHERE id = ?',
    ['returned', borrowId]
  );
}

async function getBorrowedBooksByUser(userId) {
  const [rows] = await pool.execute(
    `SELECT b.id AS borrow_id, bk.id AS book_id, bk.title, bk.author, b.borrow_date, b.return_date, b.status
     FROM borrow b
     JOIN books bk ON b.book_id = bk.id
     WHERE b.user_id = ?
     ORDER BY b.borrow_date DESC`,
    [userId]
  );

  return rows;
}

module.exports = {
  createBorrowRecord,
  findActiveBorrow,
  markAsReturned,
  getBorrowedBooksByUser,
};
