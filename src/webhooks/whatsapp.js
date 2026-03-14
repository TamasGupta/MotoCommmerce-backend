const express = require('express');
const router = express.Router();
const whatsappService = require('../services/whatsappService');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Verification endpoint for WhatsApp Webhook Setup
router.get('/', (req, res) => {
  const verify_token = process.env.WHATSAPP_VERIFY_TOKEN;
  
  let mode = req.query['hub.mode'];
  let token = req.query['hub.verify_token'];
  let challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === verify_token) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// Endpoint to receive incoming messages
router.post('/', async (req, res) => {
  try {
    const { body } = req;

    if (body.object) {
      if (
        body.entry &&
        body.entry[0].changes &&
        body.entry[0].changes[0] &&
        body.entry[0].changes[0].value.messages &&
        body.entry[0].changes[0].value.messages[0]
      ) {
        const phone_number_id = body.entry[0].changes[0].value.metadata.phone_number_id;
        const from = body.entry[0].changes[0].value.messages[0].from; // sender's phone number
        const msg_body = body.entry[0].changes[0].value.messages[0].text.body;

        console.log(`Received message from ${from}: ${msg_body}`);

        // Chatbot Logic matching PRD
        const lowerBody = msg_body.toLowerCase();

        if (lowerBody.includes('hi') || lowerBody.includes('hello')) {
          await whatsappService.sendMessage(from, 'Welcome to MotoCommerce! Looking for bike accessories? You can explore products here: https://motocommerce.example.com');
        } 
        else if (lowerBody.includes('order') && !lowerBody.includes('check')) {
          await whatsappService.sendMessage(from, 'Please confirm the product name and we will assist you with the order.');
        } 
        else if (lowerBody.includes('check order') || lowerBody.includes('status')) {
          await whatsappService.sendMessage(from, 'Please reply with your Order ID to check its status.');
        } 
        else if (lowerBody.startsWith('#')) {
          // Simplistic order lookup logic
          const orderIdStr = msg_body.trim(); // e.g., "#1234"
          // Very basic ID match. In production, mapping short `#1234` to UUID needs a specific lookup table.
          await whatsappService.sendMessage(from, `Looking up status for Order ${orderIdStr}... (Feature to be mapped to DB UUIDs)`);
        } 
        else if (lowerBody.includes('help') || lowerBody.includes('support')) {
          await whatsappService.sendMessage(from, 'Connecting you to our support agent. Please wait.');
        } 
        else {
          await whatsappService.sendMessage(from, 'Thanks for your message! Our team will get back to you soon. Type "Hi" to see options.');
        }
      }
      res.sendStatus(200);
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.sendStatus(500);
  }
});

module.exports = router;
