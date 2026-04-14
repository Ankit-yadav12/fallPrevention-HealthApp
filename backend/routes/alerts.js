const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { protect } = require('../middleware/auth');

// Public routes (from PWA)
router.post('/', alertController.createAlert);
router.get('/', alertController.getAlerts);
router.get('/stats', alertController.getStats);

// Protected routes
router.patch('/:id', protect, alertController.updateAlert);
router.delete('/:id', protect, alertController.deleteAlert);
router.delete('/', protect, alertController.clearAllAlerts);

module.exports = router;
