const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

const productsRouter = require('./src/routes/products');
const ordersRouter = require('./src/routes/orders');
const whatsappWebhook = require('./src/webhooks/whatsapp');

// Middleware
app.use(cors());
app.use(express.json());

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', environment: process.env.NODE_ENV || 'development' });
});

// Mounted Routes
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/webhooks/whatsapp', whatsappWebhook);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
