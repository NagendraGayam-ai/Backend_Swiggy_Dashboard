const Product = require('../models/Product');
const multer = require('multer');
const Firm = require('../models/Firm');
const path = require('path');

const storage = multer.diskStorage({
  destination: "./uploads/", // Folder to save images
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  },
});

const upload = multer({ storage: storage });

const addProduct = async (req, res) => {
    try {
        const { productName, price, category, bestseller, description } = req.body;
        const image = req.file ? req.file.filename : undefined;

        const firmId = req.params.firmId;
        const firm = await Firm.findById(firmId);
        if (!firm) {
            return res.status(404).json({ message: 'Firm not found' });
        }

        const product = new Product({
            productName,
            price,
            category,
            bestseller,
            description,
            image,
            firm: firm._id
        });

        const savedProduct = await product.save();
        firm.product.push(savedProduct);
        await firm.save();
        return res.status(201).json({ message: 'Product added successfully', product });
    }catch (error) {
        console.error('Error adding product:', error);
        return res.status(500).json({ message: 'Server error' });
    }
}

const getProductByFirm = async (req, res) => {
    try {
        const firmId = req.params.firmId;
        const firm = await Firm.findById(firmId).populate('product');
        if (!firm) {
            return res.status(404).json({ message: 'Firm not found' });
        }

        const restaurentName = firm.firmName;

        const products = await Product.find({ firm: firmId });
        return res.status(200).json({restaurentName, products });
    } catch (error) {
        console.error('Error fetching products:', error);
        return res.status(500).json({ message: 'Server error' });
    }
}

const deleteProductById = async (req, res) => {
    try {
        const productId = req.params.productId;
        const deletedProduct = await Product.findByIdAndDelete(productId);
        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        return res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports = { addProduct: [upload.single('image'), addProduct], getProductByFirm, deleteProductById };