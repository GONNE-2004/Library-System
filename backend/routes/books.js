const express = require('express');
const bookController = require('../controllers/bookController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/books', bookController.getAllBooks);
router.post('/books', verifyToken, isAdmin, bookController.createBook);
router.put('/books/:id', verifyToken, isAdmin, bookController.updateBook);
router.delete('/books/:id', verifyToken, isAdmin, bookController.deleteBook);

module.exports = router;
