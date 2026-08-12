const express = require('express');
const router = express.Router();
const { getMaterials, getMaterialById, createMaterial, incrementDownloads, deleteMaterial } = require('../controllers/studyMaterialController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getMaterials);
router.get('/:id', getMaterialById);
router.post('/', protect, createMaterial);
router.post('/:id/download', incrementDownloads);
router.delete('/:id', protect, deleteMaterial);

module.exports = router;
