const express = require('express');
const router = express.Router();
const sosController = require('../controllers/sosController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken);

router.post('/trigger', sosController.triggerSOS);
router.post('/notify', sosController.notifyContacts);
router.get('/history/:uid', sosController.getHistory);
router.patch('/resolve/:id', sosController.resolveSOS);

module.exports = router;
