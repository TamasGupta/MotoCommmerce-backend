const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// In a real application, you'd likely want to fetch orders for a specific customer or all for an admin
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      },
    });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      },
    });
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { customer_name, phone_number, shipping_address, items } = req.body;
    // items should be [{ product_id, quantity, price }]

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    const total_price = items.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

    // Creates or gets customer, then creates order and items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // 1. Find or create customer
      let customer = await tx.customer.findUnique({
        where: { phone_number }
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            name: customer_name,
            phone_number: phone_number,
          }
        });
      }

      // 2. Create the order
      const newOrder = await tx.order.create({
        data: {
          customer_id: customer.id,
          order_status: 'Pending',
          total_price: total_price,
          shipping_address: shipping_address,
          items: {
            create: items.map(item => ({
              product_id: item.product_id,
              quantity: item.quantity,
              price: item.price
            }))
          }
        },
        include: {
          customer: true,
          items: true
        }
      });

      return newOrder;
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;
    
    if (!order_status) {
       return res.status(400).json({ error: 'order_status is required' });
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        order_status,
      },
    });
    
    res.json(order);
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
