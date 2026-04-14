const mongoose = require('mongoose');

const sosSchema = mongoose.Schema({
    // User who created the SOS
    citizen: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Emergency type classification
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
    
    // Detailed description of emergency
    description: {
        type: String,
        required: true
    },
    
    // Enhanced location information
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: function(coords) {
                    return coords.length === 2 && 
                           coords[0] >= -180 && coords[0] <= 180 && // longitude
                           coords[1] >= -90 && coords[1] <= 90;     // latitude
                },
                message: 'Invalid coordinates. Must be [longitude, latitude] in valid ranges.'
            }
        },
        address: {
            type: String,
            required: true
        }
    },
    
    // Additional location details for better rescue coordination
    city: {
        type: String,
        required: false
    },
    state: {
        type: String,
        required: false
    },
    country: {
        type: String,
        required: false
    },
    postcode: {
        type: String,
        required: false
    },
    
    // GPS accuracy and metadata
    accuracy: {
        type: Number, // GPS accuracy in meters
        required: false
    },
    altitude: {
        type: Number, // Altitude in meters
        required: false
    },
    altitudeAccuracy: {
        type: Number, // Altitude accuracy in meters
        required: false
    },
    heading: {
        type: Number, // Direction in degrees (0-360)
        required: false,
        min: 0,
        max: 360
    },
    speed: {
        type: Number, // Speed in meters per second
        required: false,
        min: 0
    },
    
    // Location capture timestamp
    locationTimestamp: {
        type: Date,
        required: false
    },
    
    // Location capture method
    locationMethod: {
        type: String,
        enum: ['GPS', 'WiFi', 'Cellular', 'Manual', 'Unknown'],
        default: 'Unknown'
    },
    
    // Emergency images/videos
    images: [{
        type: String,
        validate: {
            validator: function(url) {
                // Basic URL validation for image URLs
                return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(url) ||
                       /^data:image\/[a-z]+;base64,/.test(url);
            },
            message: 'Invalid image URL format'
        }
    }],
    
    // Audio recordings
    audioRecordings: [{
        type: String,
        validate: {
            validator: function(url) {
                return /^https?:\/\/.+\.(mp3|wav|ogg|m4a)$/i.test(url) ||
                       /^data:audio\/[a-z]+;base64,/.test(url);
            },
            message: 'Invalid audio URL format'
        }
    }],
    
    // SOS status tracking
    status: {
        type: String,
        enum: ['Active', 'Assigned', 'Responding', 'Resolved', 'False Alarm', 'Cancelled'],
        default: 'Active'
    },
    
    // Assigned rescue team
    assignedRescueTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    
    // Emergency priority level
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
    resolutionNotes: {
        type: String
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    
    // Response time tracking
    responseTime: {
        type: Number // Response time in minutes
    },
    assignedAt: {
        type: Date
    },
    respondingAt: {
        type: Date
    },
    
    // Emergency contact information
    emergencyContact: {
        name: String,
        phone: String,
        relationship: String
    },
    
    // Additional emergency details
    numberOfPeopleInvolved: {
        type: Number,
        min: 1,
        default: 1
    },
    injuries: {
        type: String,
        enum: ['None', 'Minor', 'Serious', 'Critical', 'Unknown'],
        default: 'Unknown'
    },
    immediateDanger: {
        type: Boolean,
        default: false
    },
    
    // Weather conditions at time of SOS
    weatherConditions: {
        type: String,
        enum: ['Clear', 'Cloudy', 'Rainy', 'Stormy', 'Snowy', 'Foggy', 'Unknown'],
        default: 'Unknown'
    },
    
    // Visibility conditions
    visibility: {
        type: String,
        enum: ['Good', 'Fair', 'Poor', 'Unknown'],
        default: 'Unknown'
    },
    
    // Road conditions (if applicable)
    roadConditions: {
        type: String,
        enum: ['Clear', 'Wet', 'Icy', 'Snowy', 'Flooded', 'Blocked', 'Unknown'],
        default: 'Unknown'
    },
    
    // Building information (if applicable)
    buildingType: {
        type: String,
        enum: ['Residential', 'Commercial', 'Industrial', 'Educational', 'Healthcare', 'Government', 'Other', 'Unknown'],
        default: 'Unknown'
    },
    floorNumber: {
        type: Number,
        min: 0
    },
    buildingName: {
        type: String
    },
    
    // Special circumstances
    specialCircumstances: {
        type: String
    },
    
    // Accessibility information
    accessibilityIssues: {
        type: String
    },
    
    // Notes and updates
    notes: [{
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        note: {
            type: String,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        type: {
            type: String,
            enum: ['Update', 'Status Change', 'Location Update', 'Priority Change', 'Other'],
            default: 'Update'
        }
    }],
    
    // Communication logs
    communications: [{
        participant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        message: {
            type: String,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        type: {
            type: String,
            enum: ['Text', 'Audio', 'Image', 'Location', 'Status'],
            default: 'Text'
        }
    }],
    
    // Resource allocation
    resourcesAllocated: [{
        type: {
            type: String,
            enum: ['Ambulance', 'Fire Truck', 'Police', 'Helicopter', 'Rescue Team', 'Other'],
            required: true
        },
        quantity: {
            type: Number,
            min: 1,
            default: 1
        },
        assignedAt: {
            type: Date,
            default: Date.now
        },
        estimatedArrival: {
            type: Date
        }
    }],
    
    // Cancellation information
    cancelledAt: {
        type: Date
    },
    cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    cancellationReason: {
        type: String
    },
    
    // False alarm information
    falseAlarmReportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    falseAlarmReason: {
        type: String
    },
    
    // Metadata
    deviceInfo: {
        userAgent: String,
        platform: String,
        browser: String,
        mobile: Boolean
    },
    
    // Geospatial index for location queries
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
    }
}, {
    timestamps: true,
    // Enable automatic indexing for geospatial queries
    index: {
        location: '2dsphere'
    }
});

// Virtual fields for computed properties
sosSchema.virtual('responseDuration').get(function() {
    if (this.assignedAt && this.createdAt) {
        return Math.round((this.assignedAt - this.createdAt) / 1000 / 60); // in minutes
    }
    return null;
});

sosSchema.virtual('resolutionDuration').get(function() {
    if (this.resolvedAt && this.createdAt) {
        return Math.round((this.resolvedAt - this.createdAt) / 1000 / 60); // in minutes
    }
    return null;
});

sosSchema.virtual('isHighPriority').get(function() {
    return this.priority === 'Critical' || this.priority === 'High';
});

sosSchema.virtual('locationSummary').get(function() {
    return `${this.address}, ${this.city || 'Unknown'}, ${this.state || 'Unknown'}`;
});

// Pre-save middleware
sosSchema.pre('save', function(next) {
    // Auto-set timestamps for status changes
    if (this.isModified('status')) {
        const now = new Date();
        
        switch (this.status) {
            case 'Assigned':
                if (!this.assignedAt) this.assignedAt = now;
                break;
            case 'Responding':
                if (!this.respondingAt) this.respondingAt = now;
                break;
            case 'Resolved':
                if (!this.resolvedAt) this.resolvedAt = now;
                this.isResolved = true;
                break;
            case 'Cancelled':
                if (!this.cancelledAt) this.cancelledAt = now;
                break;
        }
    }
    
    // Calculate response time if assigned
    if (this.isModified('assignedAt') && this.assignedAt && this.createdAt) {
        this.responseTime = Math.round((this.assignedAt - this.createdAt) / 1000 / 60);
    }
    
    next();
});

// Static methods
sosSchema.statics.findByLocation = function(longitude, latitude, maxDistance = 1000) {
    return this.find({
        'location': {
            $near: {
                $geometry: {
                    type: 'Point',
                    coordinates: [longitude, latitude]
                },
                $maxDistance: maxDistance // in meters
            }
        }
    });
};

sosSchema.statics.findActiveSOS = function() {
    return this.find({
        status: { $in: ['Active', 'Assigned', 'Responding'] }
    }).populate('citizen', 'name phone email');
};

sosSchema.statics.findByPriority = function(priority) {
    return this.find({
        priority: priority,
        status: { $in: ['Active', 'Assigned', 'Responding'] }
    }).sort({ createdAt: -1 });
};

// Instance methods
sosSchema.methods.addNote = function(authorId, noteText, noteType = 'Update') {
    this.notes.push({
        author: authorId,
        note: noteText,
        type: noteType,
        timestamp: new Date()
    });
    return this.save();
};

sosSchema.methods.addCommunication = function(participantId, message, messageType = 'Text') {
    this.communications.push({
        participant: participantId,
        message: message,
        type: messageType,
        timestamp: new Date()
    });
    return this.save();
};

sosSchema.methods.assignToTeam = function(teamId) {
    this.assignedRescueTeam = teamId;
    this.status = 'Assigned';
    this.assignedAt = new Date();
    return this.save();
};

sosSchema.methods.markAsResolved = function(resolvedById, resolutionNotes) {
    this.status = 'Resolved';
    this.resolvedAt = new Date();
    this.resolvedBy = resolvedById;
    this.resolutionNotes = resolutionNotes;
    this.isResolved = true;
    return this.save();
};

sosSchema.methods.cancel = function(cancelledById, reason) {
    this.status = 'Cancelled';
    this.cancelledAt = new Date();
    this.cancelledBy = cancelledById;
    this.cancellationReason = reason;
    return this.save();
};

// Ensure virtual fields are included in JSON output
sosSchema.set('toJSON', { virtuals: true });
sosSchema.set('toObject', { virtuals: true });

// Create indexes for better query performance
sosSchema.index({ status: 1, createdAt: -1 });
sosSchema.index({ priority: 1, status: 1 });
sosSchema.index({ citizen: 1, createdAt: -1 });
sosSchema.index({ assignedRescueTeam: 1, status: 1 });
sosSchema.index({ emergencyType: 1, status: 1 });
sosSchema.index({ city: 1, status: 1 });
sosSchema.index({ 'location.coordinates': '2dsphere' });

const SOS = mongoose.model('SOS', sosSchema);

module.exports = SOS;
