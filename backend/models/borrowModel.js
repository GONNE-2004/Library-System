const { pool } = require('../config/db');

async function createBorrow(connection, userId, bookId) {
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

async function markReturned(connection, borrowId) {
  await connection.execute(
    'UPDATE borrow SET return_date = NOW(), status = ? WHERE id = ?',
    ['returned', borrowId]
  );
}

async function getUserBorrowedBooks(userId) {
  const [rows] = await pool.execute(
    `SELECT br.id AS borrow_id, b.id AS book_id, b.title, b.author, br.borrow_date, br.return_date, br.status
     FROM borrow br
     INNER JOIN books b ON b.id = br.book_id
     WHERE br.user_id = ?
     ORDER BY br.borrow_date DESC`,
    [userId]
  );

  return rows;
}

async function getAllBorrowRecords() {
  const [rows] = await pool.execute(
    `SELECT br.id AS borrow_id, u.id AS user_id, u.name AS user_name, u.email,
            b.id AS book_id, b.title, b.author, br.borrow_date, br.return_date, br.status
     FROM borrow br
     INNER JOIN users u ON u.id = br.user_id
     INNER JOIN books b ON b.id = br.book_id
     ORDER BY br.borrow_date DESC`
  );

  return rows;
}

module.exports = {
  createBorrow,
  findActiveBorrow,
  markReturned,
  getUserBorrowedBooks,
  getAllBorrowRecords,
};
