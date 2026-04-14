const EmergencyContact = require('../models/EmergencyContact');

// @desc    Get all emergency contacts
// @route   GET /api/emergency-contacts
// @access  Public (or Private/Citizen)
const getEmergencyContacts = async (req, res) => {
    try {
        const contacts = await EmergencyContact.find({}).sort({ createdAt: -1 });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add new emergency contact
// @route   POST /api/emergency-contacts
// @access  Private/Officer/Admin
const addEmergencyContact = async (req, res) => {
    try {
        const { name, number, description, type } = req.body;

        const contact = await EmergencyContact.create({
            name,
            number,
            description,
            type,
            addedBy: req.user._id
        });

        res.status(201).json(contact);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete emergency contact
// @route   DELETE /api/emergency-contacts/:id
// @access  Private/Officer/Admin
const deleteEmergencyContact = async (req, res) => {
    try {
        const contact = await EmergencyContact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({ message: 'Contact not found' });
        }

        await contact.deleteOne();
        res.json({ message: 'Contact removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getEmergencyContacts,
    addEmergencyContact,
    deleteEmergencyContact
};
