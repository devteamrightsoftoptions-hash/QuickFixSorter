const mongoose = require('mongoose');

const messageSchema = mongoose.Schema({
    sosId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SOS',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const Message = mongoose.model('Message', messageSchema);
module.exports = Message;
