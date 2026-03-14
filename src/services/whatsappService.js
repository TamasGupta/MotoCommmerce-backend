const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.token = process.env.WHATSAPP_TOKEN;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_ID;
    this.apiUrl = `https://graph.facebook.com/v17.0/${this.phoneNumberId}/messages`;
  }

  async sendMessage(to, messageText) {
    if (!this.token || !this.phoneNumberId) {
      console.warn('WhatsApp credentials not configured. Simulated sending to:', to, 'Message:', messageText);
      return; 
    }

    try {
      const response = await axios.post(
        this.apiUrl,
        {
          messaging_product: 'whatsapp',
          to: to,
          text: { body: messageText },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error sending WhatsApp message:', error.response?.data || error.message);
      throw error;
    }
  }

  // Helper template for order confirmation
  async sendOrderConfirmation(to, orderDetails) {
    const text = `Order Confirmed! \u2705\n\nOrder ID: #${orderDetails.id}\nStatus: ${orderDetails.status}\nTotal: ₹${orderDetails.totalPrice}\n\nThank you for choosing MotoCommerce!`;
    return this.sendMessage(to, text);
  }
}

module.exports = new WhatsAppService();
