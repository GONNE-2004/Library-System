const pool = require('../config/db');
const {
  createBorrowRecord,
  findActiveBorrow,
  markAsReturned,
  getBorrowedBooksByUser,
} = require('../models/borrowModel');

async function borrowBook(req, res) {
  const connection = await pool.getConnection();

  try {
    const { book_id: bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: 'book_id is required' });
    }

    await connection.beginTransaction();

    // Lock the selected book row so quantity updates are safe.
    const [bookRows] = await connection.execute('SELECT * FROM books WHERE id = ? FOR UPDATE', [bookId]);
    const book = bookRows[0];

    if (!book) {
      await connection.rollback();
      return res.status(400).json({ message: 'Book not found' });
    }

    if (book.quantity <= 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Book is out of stock' });
    }

    await createBorrowRecord(connection, userId, bookId);
    await connection.execute('UPDATE books SET quantity = quantity - 1 WHERE id = ?', [bookId]);

    await connection.commit();

    return res.status(200).json({ message: 'Book borrowed successfully' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    connection.release();
  }
}

async function returnBook(req, res) {
  const connection = await pool.getConnection();

  try {
    const { book_id: bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: 'book_id is required' });
    }

    await connection.beginTransaction();

    const activeBorrow = await findActiveBorrow(connection, userId, bookId);
    if (!activeBorrow) {
      await connection.rollback();
      return res.status(400).json({ message: 'No active borrow found for this book' });
    }

    await markAsReturned(connection, activeBorrow.id);
    await connection.execute('UPDATE books SET quantity = quantity + 1 WHERE id = ?', [bookId]);

    await connection.commit();

    return res.status(200).json({ message: 'Book returned successfully' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    connection.release();
  }
}

async function myBooks(req, res) {
  try {
    const userId = req.user.id;
    const books = await getBorrowedBooksByUser(userId);
    return res.status(200).json({ books });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

module.exports = {
  borrowBook,
  returnBook,
  myBooks,
};
