const Stripe = require('stripe');
const PaymentStrategy = require('./PaymentStrategy');
require('dotenv').config();

class StripeStrategy extends PaymentStrategy {
  constructor() {
    super();
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  }

  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata
      });

      return {
        transactionId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        status: paymentIntent.status === 'requires_payment_method' ? 'pending' : paymentIntent.status,
        rawResponse: paymentIntent
      };
    } catch (error) {
      throw new Error(`Stripe payment intent creation failed: ${error.message}`);
    }
  }

  async confirmPayment(paymentIntentId, data = {}) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: data.paymentMethodId,
        return_url: data.returnUrl
      });

      return {
        transactionId: paymentIntent.id,
        status: paymentIntent.status === 'succeeded' ? 'success' : 
                paymentIntent.status === 'requires_action' ? 'pending' : 'failed',
        rawResponse: paymentIntent
      };
    } catch (error) {
      throw new Error(`Stripe payment confirmation failed: ${error.message}`);
    }
  }

  async queryPayment(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
      
      return {
        transactionId: paymentIntent.id,
        status: paymentIntent.status === 'succeeded' ? 'success' : 
                paymentIntent.status === 'requires_payment_method' || paymentIntent.status === 'requires_action' ? 'pending' : 'failed',
        rawResponse: paymentIntent
      };
    } catch (error) {
      throw new Error(`Stripe payment query failed: ${error.message}`);
    }
  }

  async handleWebhook(payload, signature) {
    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.webhookSecret
      );

      if (event.type === 'payment_intent.succeeded') {
        return {
          transactionId: event.data.object.id,
          status: 'success',
          rawResponse: event.data.object
        };
      } else if (event.type === 'payment_intent.payment_failed') {
        return {
          transactionId: event.data.object.id,
          status: 'failed',
          rawResponse: event.data.object
        };
      }

      return null;
    } catch (error) {
      throw new Error(`Stripe webhook verification failed: ${error.message}`);
    }
  }
}

module.exports = StripeStrategy;


