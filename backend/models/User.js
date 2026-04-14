const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
        type: String,
        required: true,
        select: false,
        minlength: 6
    },
    userType: {
        type: String,
        enum: ['elderly', 'caregiver', 'admin'],
        default: 'elderly'
    },
    phone: {
        type: String,
        required: true
    },
    profileImage: {
        type: String,
        default: null
    },
    emergencyContacts: [{
        name: String,
        phone: String,
        email: String,
        relationship: String,
        isPrimary: { type: Boolean, default: false }
    }],
    medicalInfo: {
        conditions: [String],
        medications: [String],
        allergies: [String],
        bloodType: String
    },
    deviceInfo: {
        deviceId: String,
        osType: String,
        osVersion: String,
        lastActiveAt: Date
    },
    settings: {
        fallThreshold: { type: Number, default: 30 },
        warningThreshold: { type: Number, default: 15 },
        countdownTime: { type: Number, default: 10 },
        notificationsEnabled: { type: Boolean, default: true },
        vibrationEnabled: { type: Boolean, default: true },
        soundEnabled: { type: Boolean, default: true }
    },
    isActive: {
        type: Boolean,
        default: true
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

// Hash password before saving
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Method to compare passwords
UserSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Index for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ userType: 1 });

module.exports = mongoose.model('User', UserSchema);
