const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/safety-score', verifyToken, routeController.getSafetyScore);
router.get('/danger-zones', routeController.getDangerZones); 
router.get('/safe-path', verifyToken, routeController.getSafePath);

module.exports = router;
