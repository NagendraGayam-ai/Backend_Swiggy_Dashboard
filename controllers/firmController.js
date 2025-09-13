const Firm = require('../models/Firm');
const Vendor = require('../models/Vendor');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: "./uploads/", // Folder to save images
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  },
});

const upload = multer({ storage: storage });

const addFirm = async (req, res) => {
    try {
        const { firmName, area, category, region, offer } = req.body;

        const image = req.file ? req.file.filename : undefined;

        const vendor = await Vendor.findById(req.vendorId);
        if (!vendor) {
            return res.status(404).json({ message: 'Vendor not found' });
        }

        const firm = new Firm({
            firmName,
            area,
            category,
            region,
            offer,
            image,
            vendor: vendor._id
        });

        const savedFirm = await firm.save();
        vendor.firm.push(savedFirm);
        await vendor.save();
        return res.status(201).json({ message: 'Firm added successfully', firm });
    }catch (error) {
        console.error('Error adding firm:', error);
        return res.status(500).json({ message: 'Server error' });
    }
}

const deleteFirmById = async (req, res) => {
    try {
        const firmId = req.params.firmId;
        const firm = await Firm.findByIdAndDelete(firmId);
        if (!firm) {
            return res.status(404).json({ message: 'Firm not found' });
        }
        const deletedFirm = await Firm.findByIdAndDelete(firmId);
        return res.status(200).json({ message: 'Firm deleted successfully', deletedFirm });
    } catch (error) {
        console.error('Error deleting firm:', error);
        return res.status(500).json({ message: 'Server error' });
    }
}


module.exports = { addFirm: [upload.single('image'), addFirm], deleteFirmById };