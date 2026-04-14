const express = require('express');
const router = express.Router();
const {
    getEmergencyContacts,
    addEmergencyContact,
    deleteEmergencyContact
} = require('../controllers/emergencyContactController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Public/Citizen routes
router.get('/', protect, getEmergencyContacts);

// Officer/Admin routes
router.post('/', protect, restrictTo('Officer', 'Admin'), addEmergencyContact);
router.delete('/:id', protect, restrictTo('Officer', 'Admin'), deleteEmergencyContact);

module.exports = router;
