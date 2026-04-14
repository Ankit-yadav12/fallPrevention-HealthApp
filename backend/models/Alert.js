const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true,
        enum: ['Fall detected', 'Unstable motion detected', 'Test alert']
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'critical'
    },
    contact: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String }
    },
    location: {
        latitude: { type: Number, default: 0 },
        longitude: { type: Number, default: 0 },
        address: { type: String, default: 'Device GPS (simulated)' }
    },
    acceleration: {
        x: Number,
        y: Number,
        z: Number,
        magnitude: Number
    },
    status: {
        type: String,
        enum: ['received', 'sms_sent', 'call_initiated', 'completed', 'pending'],
        default: 'received'
    },
    responseTime: {
        type: Number, // milliseconds
        default: 0
    },
    acknowledged: {
        type: Boolean,
        default: false
    },
    acknowledgedAt: Date,
    acknowledgedBy: String, // Contact name/caregiver
    notes: String,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Index for better query performance
AlertSchema.index({ userId: 1, createdAt: -1 });
AlertSchema.index({ status: 1 });

module.exports = mongoose.model('Alert', AlertSchema);
