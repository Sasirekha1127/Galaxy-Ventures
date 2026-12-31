const express = require('express');
const mediaController = require('../controllers/media.controller');
const { authenticateAdmin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.use(authenticateAdmin);

router.get('/', mediaController.listMedia);
router.post('/upload', upload.single('file'), mediaController.uploadMedia);
router.delete('/:id', mediaController.deleteMedia);

module.exports = router;
