const mongoose = require('mongoose');

const sosSchema = mongoose.Schema({
    citizen: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },
    phoneNumber: {
        type: String,
        required: false
    },
    callerName: {
        type: String,
        required: false
    },
    emergencyType: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        },
        address: {
            type: String,
            required: true
        }
    },
    city: {
        type: String,
        required: false
    },
    images: [{
        type: String
    }],
    status: {
        type: String,
        enum: ['Active', 'Assigned', 'Responding', 'Arrived', 'Resolved', 'False Alarm'],
        default: 'Active'
    },
    assignedRescueTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'High'
    },
    isResolved: {
        type: Boolean,
        default: false
    },
    resolvedAt: {
        type: Date
    },
    responseTime: {
        type: Number
    },
    notes: [{
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        note: {
            type: String,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

sosSchema.index({ location: '2dsphere' });

const SOS = mongoose.model('SOS', sosSchema);
module.exports = SOS;
