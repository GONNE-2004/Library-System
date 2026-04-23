const express = require('express');
const userController = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/users', verifyToken, isAdmin, userController.getAllUsers);

module.exports = router;
