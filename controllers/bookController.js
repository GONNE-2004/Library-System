const {
  getAllBooks,
  createBook,
  updateBook,
  deleteBook,
  findBookById,
} = require('../models/bookModel');

async function getBooks(req, res) {
  try {
    const books = await getAllBooks();
    return res.status(200).json({ books });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function addBook(req, res) {
  try {
    const { title, author, quantity } = req.body;

    if (!title || !author || quantity === undefined) {
      return res.status(400).json({ message: 'Title, author, and quantity are required' });
    }

    if (Number(quantity) < 0) {
      return res.status(400).json({ message: 'Quantity cannot be negative' });
    }

    const bookId = await createBook(title, author, Number(quantity));

    return res.status(200).json({
      message: 'Book added successfully',
      book: { id: bookId, title, author, quantity: Number(quantity) },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function editBook(req, res) {
  try {
    const { id } = req.params;
    const { title, author, quantity } = req.body;

    if (!title || !author || quantity === undefined) {
      return res.status(400).json({ message: 'Title, author, and quantity are required' });
    }

    const existing = await findBookById(id);
    if (!existing) {
      return res.status(400).json({ message: 'Book not found' });
    }

    const updated = await updateBook(id, title, author, Number(quantity));
    if (!updated) {
      return res.status(400).json({ message: 'Book was not updated' });
    }

    return res.status(200).json({ message: 'Book updated successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function removeBook(req, res) {
  try {
    const { id } = req.params;

    const deleted = await deleteBook(id);
    if (!deleted) {
      return res.status(400).json({ message: 'Book not found' });
    }

    return res.status(200).json({ message: 'Book deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

module.exports = {
  getBooks,
  addBook,
  editBook,
  removeBook,
};
