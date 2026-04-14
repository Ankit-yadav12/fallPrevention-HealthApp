/**
 * SafeGuard Fall Detection - Backend API (MERN)
 * Node.js + Express + MongoDB Server
 *
 * Endpoints:
 * - POST /api/alerts - Create alert
 * - GET /api/alerts - Get alerts
 * - GET /api/alerts/stats - Get statistics
 * - PATCH /api/alerts/:id - Update alert
 * - DELETE /api/alerts/:id - Delete alert
 * - POST /api/auth/register - Register user
 * - POST /api/auth/login - Login user
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== DATABASE CONNECTION ====================

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/safeguard';

        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log(`✅ MongoDB Connected: ${mongoUri}`);
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        console.log('⚠️  Continuing without database (in-memory mode for demo)');

        // For demo purposes, allow app to run without MongoDB
        global.mongoConnected = false;
    }
};

// Connect to MongoDB
connectDB().catch(err => {
    global.mongoConnected = false;
});

// ==================== MIDDLEWARE ====================

app.use(cors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173,*').split(','),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve static files - Frontend PWA
const frontendDist = path.join(__dirname, '../frontend/dist');
const frontendSrc = path.join(__dirname, '../frontend');
app.use(express.static(frontendDist));
app.use(express.static(frontendSrc));

// Serve dashboard on /dashboard path
const dashboardPath = path.join(__dirname, '../dashboard');
app.use('/dashboard', express.static(dashboardPath));

// ==================== IN-MEMORY FALLBACK (For Demo) ====================
let demoAlerts = [];
let alertIdCounter = 1;

// ==================== ROUTES ====================

// API Routes (if MongoDB is connected)
if (global.mongoConnected !== false || process.env.NODE_ENV === 'production') {
    app.use('/api/alerts', require('./routes/alerts'));
    app.use('/api/auth', require('./routes/auth'));
}

// Demo Alert Route (works without MongoDB)
app.post('/api/alerts', async (req, res) => {
    try {
        const { message, timestamp, contact, location, acceleration } = req.body;

        if (!message || !timestamp || !contact) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: message, timestamp, contact'
            });
        }

        const alert = {
            id: alertIdCounter++,
            message,
            timestamp: new Date(timestamp),
            contact: {
                name: contact.name || 'Unknown',
                phone: contact.phone || 'Unknown',
                email: contact.email || null
            },
            location: location || 'Device GPS (simulated)',
            acceleration,
            status: 'received',
            createdAt: new Date()
        };

        demoAlerts.push(alert);

        console.log(`\n[${new Date().toISOString()}] ALERT RECEIVED:`);
        console.log(`  Message: ${alert.message}`);
        console.log(`  Contact: ${alert.contact.name} (${alert.contact.phone})`);
        console.log(`  Alert ID: ${alert.id}`);

        simulateEmergencyResponse(alert);

        res.status(201).json({
            success: true,
            message: 'Alert received successfully',
            alert
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get Alerts Demo Route
app.get('/api/alerts', (req, res) => {
    try {
        const sortedAlerts = demoAlerts
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .map(alert => ({
                ...alert,
                timestamp: new Date(alert.timestamp).toISOString(),
                createdAt: new Date(alert.createdAt).toISOString()
            }));

        res.json({
            success: true,
            count: sortedAlerts.length,
            alerts: sortedAlerts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get Latest Alerts Demo Route
app.get('/api/alerts/latest', (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;

        const latestAlerts = demoAlerts
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit)
            .map(alert => ({
                ...alert,
                timestamp: new Date(alert.timestamp).toISOString(),
                createdAt: new Date(alert.createdAt).toISOString()
            }));

        res.json({
            success: true,
            count: latestAlerts.length,
            alerts: latestAlerts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get Stats Demo Route
app.get('/api/alerts/stats', (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stats = {
            total: demoAlerts.length,
            today: demoAlerts.filter(a => new Date(a.timestamp) >= today).length,
            critical: demoAlerts.filter(a => a.message.includes('Fall')).length,
            pending: demoAlerts.filter(a => a.status === 'received').length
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
});

// Delete Alert Demo Route
app.delete('/api/alerts/:id', (req, res) => {
    try {
        const alertId = parseInt(req.params.id);
        const index = demoAlerts.findIndex(a => a.id === alertId);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        const deleted = demoAlerts.splice(index, 1)[0];
        res.json({
            success: true,
            message: 'Alert deleted successfully',
            alert: deleted
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Clear All Alerts Demo Route
app.delete('/api/alerts', (req, res) => {
    try {
        const count = demoAlerts.length;
        demoAlerts = [];

        res.json({
            success: true,
            message: `Deleted ${count} alerts`,
            deletedCount: count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        status: 'Server is running',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        mongoConnected: global.mongoConnected !== false
    });
});

// API Documentation
app.get('/api', (req, res) => {
    res.json({
        name: 'SafeGuard - Fall Detection API (MERN)',
        version: '1.0.0',
        description: 'Backend API for fall detection and prevention system',
        documentation: 'https://github.com/safeguard/docs',
        endpoints: {
            alerts: {
                'POST /api/alerts': 'Create new alert',
                'GET /api/alerts': 'Get all alerts',
                'GET /api/alerts/latest': 'Get latest alerts',
                'GET /api/alerts/stats': 'Get statistics',
                'DELETE /api/alerts/:id': 'Delete alert',
                'DELETE /api/alerts': 'Clear all alerts'
            },
            system: {
                'GET /api/health': 'Health check',
                'GET /api': 'This documentation'
            }
        },
        status: 'Running',
        mode: global.mongoConnected ? 'MongoDB' : 'In-memory (Demo)'
    });
});

// SPA fallback
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html')).catch(() => {
        res.sendFile(path.join(__dirname, '../frontend/index.html'));
    });
});

// ==================== ERROR HANDLING ====================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path,
        method: req.method,
        availableEndpoints: {
            'GET /api': 'API documentation',
            'GET /api/health': 'Health check',
            'POST /api/alerts': 'Create alert',
            'GET /api/alerts': 'Get alerts',
            'DELETE /api/alerts/:id': 'Delete alert'
        }
    });
});

app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ==================== SERVER STARTUP ====================

const server = app.listen(PORT, () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║    SafeGuard - Fall Detection API (MERN + PWA Ready)        ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`📝 API Documentation: http://localhost:${PORT}/api`);
    console.log(`🔐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📦 Mode: ${global.mongoConnected ? '🗄️  MongoDB' : '💾 In-memory (Demo)'}`);
    console.log(`\n📍 Available Routes:`);
    console.log(`   POST   /api/alerts          (Create alert)`);
    console.log(`   GET    /api/alerts          (Get all alerts)`);
    console.log(`   GET    /api/alerts/latest   (Get recent alerts)`);
    console.log(`   GET    /api/alerts/stats    (Get statistics)`);
    console.log(`   DELETE /api/alerts/:id      (Delete alert)`);
    console.log(`   DELETE /api/alerts          (Clear all)`);
    console.log(`   GET    /api/health          (Health check)`);
    console.log(`   GET    /api                 (Documentation)\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Closing server...');
    server.close(() => {
        console.log('Server closed');
        if (mongoose.connection) {
            mongoose.connection.close();
        }
        process.exit(0);
    });
});

module.exports = app;

// ==================== HELPER FUNCTIONS ====================

function simulateEmergencyResponse(alert) {
    console.log(`\n📞 EMERGENCY RESPONSE SIMULATION:`);
    console.log(`   Initiating contact with ${alert.contact.name}`);

    setTimeout(() => {
        console.log(`   📱 SMS sent to ${alert.contact.phone}`);
        alert.status = 'sms_sent';
    }, 1000);

    setTimeout(() => {
        console.log(`   📞 Phone call initiated to ${alert.contact.name}`);
        alert.status = 'call_initiated';
    }, 2000);

    if (alert.contact.email) {
        setTimeout(() => {
            console.log(`   📧 Email sent to ${alert.contact.email}`);
        }, 3000);
    }

    setTimeout(() => {
        alert.status = 'completed';
        console.log(`   ✅ Emergency response completed\n`);
    }, 4000);
}
