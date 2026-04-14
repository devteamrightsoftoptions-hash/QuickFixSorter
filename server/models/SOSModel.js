const mongoose = require('mongoose');

const sosSchema = mongoose.Schema({
    // User who created the SOS
    citizen: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Emergency type
    emergencyType: {
        type: String,
        required: true,
        enum: [
            'Medical', 
            'Fire', 
            'Accident', 
            'Crime', 
            'Natural Disaster', 
            'Women Safety', 
            'Harassment', 
            'Domestic Violence', 
            'Other'
        ]
    },
    
    // Emergency description
    description: {
        type: String,
        required: true
    },
    
    // Location information
    latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
    },
    
    longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
    },
    
    address: {
        type: String,
        required: true
    },
    
    city: {
        type: String
    },
    
    state: {
        type: String
    },
    
    country: {
        type: String
    },
    
    postcode: {
        type: String
    },
    
    // GPS accuracy
    accuracy: {
        type: Number // GPS accuracy in meters
    },
    
    // Location timestamp
    locationTimestamp: {
        type: Date
    },
    
    // Emergency images
    images: [{
        type: String
    }],
    
    // SOS status
    status: {
        type: String,
        enum: ['Active', 'Assigned', 'Responding', 'Resolved', 'False Alarm'],
        default: 'Active'
    },
    
    // Assigned rescue team
    assignedRescueTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    
    // Priority level
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'High'
    },
    
    // Resolution tracking
    isResolved: {
        type: Boolean,
        default: false
    },
    
    resolvedAt: {
        type: Date
    },
    
    responseTime: {
        type: Number // Response time in minutes
    },
    
    // Notes and updates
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

// Create indexes for better performance
sosSchema.index({ status: 1, createdAt: -1 });
sosSchema.index({ priority: 1, status: 1 });
sosSchema.index({ citizen: 1, createdAt: -1 });
sosSchema.index({ assignedRescueTeam: 1, status: 1 });
sosSchema.index({ emergencyType: 1, status: 1 });
sosSchema.index({ city: 1, status: 1 });

// Static method to find active SOS
sosSchema.statics.findActive = function() {
    return this.find({
        status: { $in: ['Active', 'Assigned', 'Responding'] }
    }).populate('citizen', 'name phone email');
};

// Instance method to assign rescue team
sosSchema.methods.assignTeam = function(teamId) {
    this.assignedRescueTeam = teamId;
    this.status = 'Assigned';
    return this.save();
};

// Instance method to resolve SOS
sosSchema.methods.resolve = function() {
    this.status = 'Resolved';
    this.isResolved = true;
    this.resolvedAt = new Date();
    return this.save();
};

const SOS = mongoose.model('SOS', sosSchema);

module.exports = SOS;
