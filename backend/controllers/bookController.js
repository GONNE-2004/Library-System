const bookModel = require('../models/bookModel');

async function getAllBooks(req, res) {
  try {
    const books = await bookModel.getAllBooks();
    return res.status(200).json({ books });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function createBook(req, res) {
  try {
    const { title, author, quantity } = req.body;
    if (!title || !author || quantity === undefined) {
      return res.status(400).json({ message: 'title, author and quantity are required' });
    }

    if (Number(quantity) < 0) {
      return res.status(400).json({ message: 'quantity must be zero or greater' });
    }

    const bookId = await bookModel.createBook(title, author, Number(quantity));
    return res.status(201).json({ message: 'Book created', id: bookId });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function updateBook(req, res) {
  try {
    const { id } = req.params;
    const { title, author, quantity } = req.body;

    if (!title || !author || quantity === undefined) {
      return res.status(400).json({ message: 'title, author and quantity are required' });
    }

    if (Number(quantity) < 0) {
      return res.status(400).json({ message: 'quantity must be zero or greater' });
    }

    const affected = await bookModel.updateBook(id, title, author, Number(quantity));
    if (!affected) {
      return res.status(400).json({ message: 'Book not found' });
    }

    return res.status(200).json({ message: 'Book updated' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

async function deleteBook(req, res) {
  try {
    const { id } = req.params;
    const affected = await bookModel.deleteBook(id);
    if (!affected) {
      return res.status(400).json({ message: 'Book not found' });
    }

    return res.status(200).json({ message: 'Book deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
}

module.exports = {
  getAllBooks,
  createBook,
  updateBook,
  deleteBook,
};
