const Vendor = require('../models/Vendor');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dotEnv = require('dotenv');

dotEnv.config();

const secretKey = process.env.WhatIsYourSecret

const vendorRegister = async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const vendorEmail = await Vendor.findOne({ email });
        if (vendorEmail) {
            return res.status(400).json({ message: 'Vendor already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newVendor = new Vendor({
            username,
            email,
            password: hashedPassword
        });
        await newVendor.save();
        res.status(201).json({ message: 'Vendor registered successfully' });
        console.log("Registered Successfully");
    } catch (error) { 
        res.status(500).json({ message: 'Server error' });
        console.error('Error registering vendor:', error);
    }
}

const vendorLogin = async (req, res) => {
    const { email, password } = req.body;
    try {
        const vendor = await Vendor.findOne({ email });
        if (!vendor || !(await bcrypt.compare(password, vendor.password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ vendorId: vendor._id }, secretKey, { expiresIn: '1h' });

        res.status(200).json({ message: 'Login successful', token });
        console.log("Login Successfully", token);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
        console.error('Error logging in vendor:', error);
    }
}

const getAllVendors = async (req, res) => {
    try {
        const vendors = await Vendor.find().populate('firm');
        res.status(200).json(vendors);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
        console.error('Error fetching vendors:', error);
    }
}

const getVendorById = async (req, res) => {
    const vendorId = req.params.id;
    try {
        const vendor = await Vendor.findById(vendorId).populate('firm');
        if (!vendor) {
            return res.status(404).json({ message: 'Vendor not found' });
        }
        res.status(200).json({ vendor });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
        console.error('Error fetching vendor:', error);
    }
}


module.exports = { vendorRegister, vendorLogin, getAllVendors, getVendorById };