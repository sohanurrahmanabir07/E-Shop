const axios = require('axios');
const PaymentStrategy = require('./PaymentStrategy');
require('dotenv').config();

class BkashStrategy extends PaymentStrategy {
  constructor() {
    super();
    this.baseUrl = process.env.BKASH_BASE_URL || 'https://tokenized.sandbox.bka.sh/v1.2.0-beta';
    this.appKey = process.env.BKASH_APP_KEY;
    this.appSecret = process.env.BKASH_APP_SECRET;
    this.username = process.env.BKASH_USERNAME;
    this.password = process.env.BKASH_PASSWORD;
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async getAccessToken() {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/token/grant`,
        {
          app_key: this.appKey,
          app_secret: this.appSecret
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            username: this.username,
            password: this.password
          }
        }
      );

      if (response.data && response.data.id_token) {
        this.accessToken = response.data.id_token;
        // Set expiry to 50 minutes (tokens typically last 1 hour)
        this.tokenExpiry = Date.now() + (50 * 60 * 1000);
        return this.accessToken;
      }

      throw new Error('Failed to get bKash access token');
    } catch (error) {
      throw new Error(`bKash token grant failed: ${error.message}`);
    }
  }

  async createPaymentIntent(amount, currency = 'BDT', metadata = {}) {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/create`,
        {
          mode: '0011',
          payerReference: metadata.payerReference || 'user_' + Date.now(),
          callbackURL: metadata.callbackURL || 'http://localhost:3000/api/payments/bkash/callback',
          amount: amount.toString(),
          currency,
          intent: 'sale',
          merchantInvoiceNumber: metadata.merchantInvoiceNumber || 'INV_' + Date.now()
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-App-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.paymentID) {
        return {
          transactionId: response.data.paymentID,
          status: 'pending',
          rawResponse: response.data
        };
      }

      throw new Error('Failed to create bKash payment');
    } catch (error) {
      throw new Error(`bKash payment creation failed: ${error.message}`);
    }
  }

  async confirmPayment(paymentId, data = {}) {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/execute/${paymentId}`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-App-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.transactionStatus) {
        return {
          transactionId: response.data.paymentID,
          status: response.data.transactionStatus === 'Completed' ? 'success' : 'failed',
          rawResponse: response.data
        };
      }

      throw new Error('Failed to execute bKash payment');
    } catch (error) {
      throw new Error(`bKash payment execution failed: ${error.message}`);
    }
  }

  async queryPayment(paymentId) {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.get(
        `${this.baseUrl}/tokenized/checkout/payment/query/${paymentId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-App-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.transactionStatus) {
        return {
          transactionId: response.data.paymentID,
          status: response.data.transactionStatus === 'Completed' ? 'success' : 
                  response.data.transactionStatus === 'Initiated' ? 'pending' : 'failed',
          rawResponse: response.data
        };
      }

      throw new Error('Failed to query bKash payment');
    } catch (error) {
      throw new Error(`bKash payment query failed: ${error.message}`);
    }
  }

  async handleWebhook(payload, signature) {
    // bKash webhook handling would be implemented based on their webhook format
    // For now, return null as bKash may use different webhook mechanisms
    return null;
  }
}

module.exports = BkashStrategy;


