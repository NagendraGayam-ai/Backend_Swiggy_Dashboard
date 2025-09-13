const Vendor = require('../models/Vendor');
const jwt = require('jsonwebtoken');
const dotEnv = require('dotenv');

dotEnv.config();

const secretKey = process.env.WhatIsYourSecret

const verifyToken = async(req, res, next) => {
    const token = req.headers.token;
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }
    try {
        const decoded = jwt.verify(token, secretKey);
        const vendor = await Vendor.findById(decoded.vendorId);
        if (!vendor) {
            return res.status(401).json({ message: 'vendor not found' });
        }
        req.vendorId = vendor._id;
        next();
    }
    catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
        console.error('Error verifying token:', error);
    }
}

module.exports = verifyToken;