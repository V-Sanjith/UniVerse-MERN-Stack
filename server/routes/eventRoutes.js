const express = require('express');
const router = express.Router();
const { getEvents, getEventById, createEvent, joinLeaveEvent, deleteEvent } = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/', protect, createEvent);
router.post('/:id/rsvp', protect, joinLeaveEvent);
router.delete('/:id', protect, deleteEvent);

module.exports = router;
