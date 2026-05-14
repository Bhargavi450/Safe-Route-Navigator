const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const verifyToken = require('../middleware/authMiddleware');
const multer = require('multer');
const fs = require('fs');

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

const upload = multer({ dest: 'uploads/' });

router.get('/all', reportController.getAllReports); 
router.get('/:id', reportController.getReport);

router.use(verifyToken);
router.post('/create', upload.single('image'), reportController.createReport);
router.patch('/verify/:id', reportController.verifyReport);
router.delete('/:id', reportController.deleteReport);

module.exports = router;
