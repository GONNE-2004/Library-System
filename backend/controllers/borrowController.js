const { pool } = require('../config/db');
const bookModel = require('../models/bookModel');
const borrowModel = require('../models/borrowModel');

async function borrowBook(req, res) {
  let connection;

  try {
    connection = await pool.getConnection();
    const { book_id: bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: 'book_id is required' });
    }

    await connection.beginTransaction();

    const book = await bookModel.getBookByIdForUpdate(connection, bookId);
    if (!book) {
      await connection.rollback();
      return res.status(400).json({ message: 'Book not found' });
    }

    if (book.quantity <= 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Book is out of stock' });
    }

    await borrowModel.createBorrow(connection, userId, bookId);
    await bookModel.decrementQuantity(connection, bookId);

    await connection.commit();
    return res.status(200).json({ message: 'Book borrowed successfully' });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

async function returnBook(req, res) {
  let connection;

  try {
    connection = await pool.getConnection();
    const { book_id: bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: 'book_id is required' });
    }

    await connection.beginTransaction();

    const activeBorrow = await borrowModel.findActiveBorrow(connection, userId, bookId);
    if (!activeBorrow) {
      await connection.rollback();
      return res.status(400).json({ message: 'No active borrow found' });
    }

    await borrowModel.markReturned(connection, activeBorrow.id);
    await bookModel.incrementQuantity(connection, bookId);

    await connection.commit();
    return res.status(200).json({ message: 'Book returned successfully' });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

async function getUserBorrowedBooks(req, res) {
  try {
    const rows = await borrowModel.getUserBorrowedBooks(req.user.id);
    return res.status(200).json({ books: rows });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function getAllBorrowRecords(req, res) {
  try {
    const records = await borrowModel.getAllBorrowRecords();
    return res.status(200).json({ records });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

module.exports = {
  borrowBook,
  returnBook,
  getUserBorrowedBooks,
  getAllBorrowRecords,
};
