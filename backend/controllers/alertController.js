const Alert = require('../models/Alert');
const User = require('../models/User');

// @desc    Create a new alert
// @route   POST /api/alerts
// @access  Public (from PWA)
exports.createAlert = async (req, res) => {
    try {
        const { message, timestamp, contact, location, acceleration } = req.body;

        // Validation
        if (!message || !timestamp || !contact) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: message, timestamp, contact'
            });
        }

        // Create alert
        const alert = await Alert.create({
            userId: req.body.userId || null,
            message,
            severity: message.includes('Fall') ? 'critical' : 'high',
            contact,
            location: location || { address: 'Device GPS (simulated)' },
            acceleration,
            status: 'received',
            responseTime: Date.now() - new Date(timestamp).getTime()
        });

        // Log for demo
        console.log(`\n[${new Date().toISOString()}] ALERT RECEIVED:`);
        console.log(`  Message: ${alert.message}`);
        console.log(`  Contact: ${alert.contact.name} (${alert.contact.phone})`);
        console.log(`  Alert ID: ${alert._id}`);

        // Simulate emergency response
        simulateEmergencyResponse(alert);

        res.status(201).json({
            success: true,
            message: 'Alert received successfully',
            alert
        });
    } catch (error) {
        console.error('Error creating alert:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Internal server error'
        });
    }
};

// @desc    Get all alerts
// @route   GET /api/alerts
// @access  Private (Caregiver)
exports.getAlerts = async (req, res) => {
    try {
        const { userId, status, startDate, endDate } = req.query;
        let query = {};

        if (userId) query.userId = userId;
        if (status) query.status = status;

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const alerts = await Alert.find(query)
            .sort({ createdAt: -1 })
            .populate('userId', 'name email phone');

        res.json({
            success: true,
            count: alerts.length,
            alerts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get alert statistics
// @route   GET /api/alerts/stats
// @access  Private
exports.getStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stats = {
            total: await Alert.countDocuments(),
            today: await Alert.countDocuments({ createdAt: { $gte: today } }),
            critical: await Alert.countDocuments({ severity: 'critical' }),
            pending: await Alert.countDocuments({ acknowledged: false })
        };

        res.json({
            success: true,
            stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update alert status
// @route   PATCH /api/alerts/:id
// @access  Private
exports.updateAlert = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, acknowledged, notes } = req.body;

        const alert = await Alert.findByIdAndUpdate(
            id,
            {
                status,
                acknowledged,
                acknowledgedAt: acknowledged ? new Date() : null,
                notes,
                updatedAt: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!alert) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        res.json({
            success: true,
            alert
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Delete an alert
// @route   DELETE /api/alerts/:id
// @access  Private
exports.deleteAlert = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);

        if (!alert) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Clear all alerts
// @route   DELETE /api/alerts
// @access  Private
exports.clearAllAlerts = async (req, res) => {
    try {
        const result = await Alert.deleteMany({});

        res.json({
            success: true,
            message: `Deleted ${result.deletedCount} alerts`,
            deletedCount: result.deletedCount
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Helper function to simulate emergency response
function simulateEmergencyResponse(alert) {
    console.log(`\n📞 EMERGENCY RESPONSE SIMULATION:`);
    console.log(`   Initiating contact with ${alert.contact.name}`);

    setTimeout(() => {
        console.log(`   📱 SMS sent to ${alert.contact.phone}: "Fall detected. Alert sent to emergency contact."`);
        Alert.findByIdAndUpdate(alert._id, { status: 'sms_sent' }).exec();
    }, 1000);

    setTimeout(() => {
        console.log(`   📞 Phone call initiated to ${alert.contact.name} (${alert.contact.phone})`);
        Alert.findByIdAndUpdate(alert._id, { status: 'call_initiated' }).exec();
    }, 2000);

    if (alert.contact.email) {
        setTimeout(() => {
            console.log(`   📧 Email sent to ${alert.contact.email}`);
        }, 3000);
    }

    setTimeout(() => {
        Alert.findByIdAndUpdate(alert._id, { status: 'completed' }).exec();
        console.log(`   ✅ Emergency response completed\n`);
    }, 4000);
}
