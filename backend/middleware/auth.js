const jwt = require('jsonwebtoken');

exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Not authorized to access this route'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Not authorized to access this route'
        });
    }
};

exports.authorize = (...roles) => {
    return async (req, res, next) => {
        const user = await require('../models/User').findById(req.userId);

        if (!user || !roles.includes(user.userType)) {
            return res.status(403).json({
                success: false,
                error: 'User role not authorized to access this route'
            });
        }

        next();
    };
};
