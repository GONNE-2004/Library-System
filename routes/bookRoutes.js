const express = require('express');
const { getBooks, addBook, editBook, removeBook } = require('../controllers/bookController');
const { authenticateToken, authorizeAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/books', getBooks);
router.post('/books', authenticateToken, authorizeAdmin, addBook);
router.put('/books/:id', authenticateToken, authorizeAdmin, editBook);
router.delete('/books/:id', authenticateToken, authorizeAdmin, removeBook);

module.exports = router;
