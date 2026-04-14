const Message = require('../models/Message');

// @desc    Get messages for an SOS request
// @route   GET /api/chat/:sosId
// @access  Private
const getMessages = async (req, res) => {
    try {
        const messages = await Message.find({ sosId: req.params.sosId })
            .populate('sender', 'name role')
            .sort({ createdAt: 1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send a message
// @route   POST /api/chat
// @access  Private
const sendMessage = async (req, res) => {
    try {
        const { sosId, text } = req.body;
        const message = await Message.create({
            sosId,
            sender: req.user._id,
            text
        });

        const populatedMessage = await Message.findById(message._id)
            .populate('sender', 'name role');

        res.status(201).json(populatedMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMessages,
    sendMessage
};
