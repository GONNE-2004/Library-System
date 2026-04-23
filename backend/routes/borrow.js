const express = require('express');
const borrowController = require('../controllers/borrowController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/borrow', verifyToken, borrowController.borrowBook);
router.post('/return', verifyToken, borrowController.returnBook);
router.get('/my-books', verifyToken, borrowController.getUserBorrowedBooks);
router.get('/borrow-records', verifyToken, isAdmin, borrowController.getAllBorrowRecords);

module.exports = router;
