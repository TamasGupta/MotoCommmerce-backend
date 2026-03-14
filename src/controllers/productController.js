const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getAllProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        media: true,
      },
    });
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        media: true,
      },
    });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, description, category, price, stock_status, compatibility, mediaUrls } = req.body;
    
    const productData = {
      name,
      description,
      category,
      price,
      stock_status,
      compatibility,
    };
    
    if (mediaUrls && Array.isArray(mediaUrls) && mediaUrls.length > 0) {
      productData.media = {
        create: mediaUrls.map(url => ({
          url,
          media_type: 'image', // simplified for now
        }))
      };
    }

    const product = await prisma.product.create({
      data: productData,
      include: {
        media: true
      }
    });
    
    res.status(201).json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, price, stock_status, compatibility } = req.body;
    
    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description,
        category,
        price,
        stock_status,
        compatibility,
      },
    });
    
    res.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Using transaction since we need to delete media first if CASCADE isn't set
    await prisma.$transaction([
      prisma.productMedia.deleteMany({ where: { product_id: id } }),
      prisma.orderItem.deleteMany({ where: { product_id: id } }), // Be careful with this in prod!
      prisma.product.delete({ where: { id } })
    ]);
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
