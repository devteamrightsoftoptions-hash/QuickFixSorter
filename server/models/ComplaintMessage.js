const mongoose = require('mongoose');

const complaintMessageSchema = mongoose.Schema({
    complaintId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint',
        required: true,
        index: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    senderName: { type: String, default: '' },
    senderRole: {
        type: String,
        enum: ['Citizen', 'Officer', 'Admin', 'System'],
        default: 'System'
    },
    text: { type: String, required: true, trim: true },
    // Used for transfer/status change auto-messages
    type: {
        type: String,
        enum: ['message', 'status_change', 'transfer', 'assignment'],
        default: 'message'
    },
    metadata: {
        // For transfer messages — who it went to
        transferredTo: { type: String, default: '' },
        transferReason: { type: String, default: '' },
        newStatus: { type: String, default: '' }
    },
    isRead: { type: Boolean, default: false }
}, { timestamps: true });

const ComplaintMessage = mongoose.model('ComplaintMessage', complaintMessageSchema);
module.exports = ComplaintMessage;
