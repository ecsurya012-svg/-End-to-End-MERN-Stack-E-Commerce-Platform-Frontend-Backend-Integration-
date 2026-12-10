const express = require('express');
const router = express.Router();
const {
  createMessage,
  getMessages,
  updateMessageStatus,
  deleteMessage,
} = require('../controllers/contactController');
const { protect, optionalAuth, restrictTo } = require('../middleware/authMiddleware');

// Public contact form (a signed-in user's id is attached when a token is sent)
router.post('/', optionalAuth, createMessage);

// Admin inbox
router.get('/', protect, restrictTo('admin'), getMessages);
router.patch('/:id/status', protect, restrictTo('admin'), updateMessageStatus);
router.delete('/:id', protect, restrictTo('admin'), deleteMessage);

module.exports = router;
