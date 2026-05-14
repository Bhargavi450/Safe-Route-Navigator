const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/profile', userController.getProfile);
router.put('/update', userController.updateProfile);
router.post('/contacts/add', userController.addContact);
router.get('/contacts/:uid', userController.getContacts);
router.delete('/contacts/:id', userController.deleteContact);

module.exports = router;
