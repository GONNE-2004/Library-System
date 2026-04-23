const express = require('express');
const { borrowBook, returnBook, myBooks } = require('../controllers/borrowController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/borrow', authenticateToken, borrowBook);
router.post('/return', authenticateToken, returnBook);
router.get('/my-books', authenticateToken, myBooks);

module.exports = router;
