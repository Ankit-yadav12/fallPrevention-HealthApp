const mongoose = require('mongoose');

const EmergencyContactSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true
    },
    email: {
        type: String,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    relationship: {
        type: String,
        enum: ['spouse', 'child', 'sibling', 'friend', 'caregiver', 'doctor', 'other'],
        default: 'other'
    },
    isPrimary: {
        type: Boolean,
        default: false
    },
    notificationMethods: {
        sms: { type: Boolean, default: true },
        call: { type: Boolean, default: true },
        email: { type: Boolean, default: false },
        whatsapp: { type: Boolean, default: false }
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    verificationExpire: Date,
    lastAlertSent: Date,
    alertCount: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

EmergencyContactSchema.index({ userId: 1 });
EmergencyContactSchema.index({ isPrimary: 1 });

module.exports = mongoose.model('EmergencyContact', EmergencyContactSchema);
