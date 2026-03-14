const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const productsToSeed = [
  {
    name: 'Stealth Carbon Fiber Helmet',
    category: 'Safety Gear',
    price: 15499,
    stock_status: 'In Stock',
    description: 'Ultra-lightweight aerodynamic carbon fiber helmet with active ventilation.',
    compatibility: 'Universal',
    mediaUrl: 'https://images.unsplash.com/photo-1557992260-ec58e38d363c?w=600&h=600&fit=crop'
  },
  {
    name: 'All-Weather Touring Gloves',
    category: 'Apparel',
    price: 3200,
    stock_status: 'Low Stock',
    description: 'Waterproof insulated gloves with knuckle protection and touchscreen capability.',
    compatibility: 'Universal',
    mediaUrl: 'https://images.unsplash.com/photo-1620021598444-48f88bc611c3?w=600&h=600&fit=crop'
  },
  {
    name: 'LED Auxiliary Fog Lights',
    category: 'Lighting',
    price: 4500,
    stock_status: 'In Stock',
    description: 'High-intensity 40W fog lights for superior night visibility.',
    compatibility: 'Adventure Bikes',
    mediaUrl: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=600&h=600&fit=crop'
  },
  {
    name: 'Universal Tank Bag',
    category: 'Luggage',
    price: 2800,
    stock_status: 'Out of Stock',
    description: 'Magnetic waterproof tank bag with map holder and expansion zipper.',
    compatibility: 'Metal Tanks Only',
    mediaUrl: 'https://images.unsplash.com/photo-1616422285623-14ff91f4d92f?w=600&h=600&fit=crop'
  }
];

async function main() {
  console.log('Start seeding ...');
  
  // Clear existing items for idempotency
  await prisma.orderItem.deleteMany({});
  await prisma.productMedia.deleteMany({});
  await prisma.product.deleteMany({});
  
  for (const product of productsToSeed) {
    const { mediaUrl, ...productData } = product;
    
    const newProduct = await prisma.product.create({
      data: {
        ...productData,
        media: {
          create: [
            {
              url: mediaUrl,
              media_type: 'image'
            }
          ]
        }
      }
    });
    console.log(`Created product with id: ${newProduct.id}`);
  }
  
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
