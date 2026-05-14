const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/verify-token', verifyToken, authController.verifyTokenRoute);

module.exports = router;
