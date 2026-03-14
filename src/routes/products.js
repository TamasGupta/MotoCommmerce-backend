const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// GET all products
router.get('/', productController.getAllProducts);

// GET a single product
router.get('/:id', productController.getProductById);

// POST a new product (Admin)
router.post('/', productController.createProduct);

// PUT update a product (Admin)
router.put('/:id', productController.updateProduct);

// DELETE a product (Admin)
router.delete('/:id', productController.deleteProduct);

module.exports = router;
