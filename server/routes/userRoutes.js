const express = require('express');
const router = express.Router();
const { getStudents, getStudentById, sendConnectionRequest, getUserConnections } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.post('/connect/:id', protect, sendConnectionRequest);
router.get('/connections', protect, getUserConnections);

module.exports = router;
