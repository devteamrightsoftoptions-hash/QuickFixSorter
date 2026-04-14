const mongoose = require('mongoose');

const complaintSchema = mongoose.Schema({
    citizen: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: false,
        default: 'Delhi'
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number],
            index: '2dsphere'
        },
        address: {
            type: String,
            required: true
        },
        isManual: {
            type: Boolean,
            default: false
        }
    },
    images: [{
        type: String
    }],
    status: {
        type: String,
        enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Rejected', 'Transferred'],
        default: 'Pending'
    },
    assignedOfficer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department'
    },
    transferredTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department'
    },
    transferredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    transferredAt: {
        type: Date
    },
    transferReason: {
        type: String,
        required: false
    },
    transferMessage: {
        type: String,
        required: false
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
    },
    resolutionNotes: {
        type: String,
        default: ''
    },
    resolvedAt: {
        type: Date
    },
    citizenFeedback: {
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String },
        submittedAt: { type: Date }
    },
    statusHistory: [
        {
            status: { type: String },
            note: { type: String, default: '' },
            changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            changedByName: { type: String, default: '' },
            timestamp: { type: Date, default: Date.now }
        }
    ]
}, {
    timestamps: true
});

const Complaint = mongoose.model('Complaint', complaintSchema);
module.exports = Complaint;
