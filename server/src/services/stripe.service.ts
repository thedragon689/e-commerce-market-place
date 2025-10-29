import Stripe from 'stripe';
import { DatabaseService } from './database.service';

export interface PaymentIntentData {
  amount: number;
  currency: string;
  customerId?: string;
  metadata?: Record<string, string>;
  description?: string;
}

export interface CreateCustomerData {
  email: string;
  name?: string;
  phone?: string;
  address?: Stripe.AddressParam;
}

export interface PaymentResult {
  success: boolean;
  paymentIntentId?: string;
  clientSecret?: string;
  error?: string;
  customerId?: string;
}

export class StripeService {
  private static instance: StripeService;
  private stripe: Stripe | null = null;
  private db: DatabaseService;
  private initialized: boolean = false;

  private constructor() {
    this.db = DatabaseService.getInstance();
  }
  
  private initializeStripe() {
    if (!this.initialized) {
      const stripeKey = process.env.STRIPE_SECRET_KEY || '';
      if (stripeKey) {
this.stripe = new Stripe(stripeKey, {
          apiVersion: '2023-10-16',
        });
      } else {
        console.warn('⚠️ Stripe API key not configured. Stripe features will be disabled.');
        this.stripe = null;
      }
      this.initialized = true;
    }
    return this.stripe;
  }
  
  private isStripeAvailable(): boolean {
    return !!this.initializeStripe();
  }

  public static getInstance(): StripeService {
    if (!StripeService.instance) {
      StripeService.instance = new StripeService();
    }
    return StripeService.instance;
  }

  public isConfigured(): boolean {
    return this.stripe !== null;
  }

  /**
   * Crea un nuovo customer Stripe
   */
  public async createCustomer(data: CreateCustomerData): Promise<Stripe.Customer> {
    const stripe = this.initializeStripe();
    if (!stripe) {
      throw new Error('Stripe not configured. Please set STRIPE_SECRET_KEY in environment variables.');
    }
    
    try {
      const customer = await stripe.customers.create({
        email: data.email,
        name: data.name,
        phone: data.phone,
        address: data.address,
        metadata: {
          source: 'artistic_ecommerce'
        }
      });

      // Salva il customer ID nel database
      await this.saveCustomerId(data.email, customer.id);

      return customer;
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw new Error('Failed to create customer');
    }
  }

  /**
   * Crea un Payment Intent per il pagamento
   */
  public async createPaymentIntent(data: PaymentIntentData): Promise<PaymentResult> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(data.amount * 100), // Converti in centesimi
        currency: data.currency || 'eur',
        customer: data.customerId,
        metadata: data.metadata || {},
        description: data.description,
        automatic_payment_methods: {
          enabled: true,
        },
        confirmation_method: 'manual',
        confirm: false,
      });

      return {
        success: true,
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret || undefined,
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Conferma un Payment Intent
   */
  public async confirmPaymentIntent(paymentIntentId: string): Promise<PaymentResult> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId);

      if (paymentIntent.status === 'succeeded') {
        return {
          success: true,
          paymentIntentId: paymentIntent.id,
        };
      } else {
        return {
          success: false,
          error: `Payment failed with status: ${paymentIntent.status}`,
        };
      }
    } catch (error) {
      console.error('Error confirming payment intent:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Recupera i dettagli di un Payment Intent
   */
  public async getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent | null> {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      console.error('Error retrieving payment intent:', error);
      return null;
    }
  }

  /**
   * Crea un Setup Intent per salvare metodi di pagamento
   */
  public async createSetupIntent(customerId: string): Promise<PaymentResult> {
    try {
      const setupIntent = await this.stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
        usage: 'off_session',
      });

      return {
        success: true,
        clientSecret: setupIntent.client_secret || undefined,
      };
    } catch (error) {
      console.error('Error creating setup intent:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Ottiene i metodi di pagamento di un customer
   */
  public async getCustomerPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]> {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return paymentMethods.data;
    } catch (error) {
      console.error('Error retrieving payment methods:', error);
      return [];
    }
  }

  /**
   * Crea un pagamento ricorrente (subscription)
   */
  public async createSubscription(
    customerId: string,
    priceId: string,
    metadata?: Record<string, string>
  ): Promise<Stripe.Subscription | null> {
    try {
      const subscription = await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        metadata: metadata || {},
        expand: ['latest_invoice.payment_intent'],
      });

      return subscription;
    } catch (error) {
      console.error('Error creating subscription:', error);
      return null;
    }
  }

  /**
   * Annulla una subscription
   */
  public async cancelSubscription(subscriptionId: string): Promise<boolean> {
    try {
      await this.stripe.subscriptions.cancel(subscriptionId);
      return true;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return false;
    }
  }

  /**
   * Crea un refund
   */
  public async createRefund(
    paymentIntentId: string,
    amount?: number,
    reason?: Stripe.RefundCreateParams.Reason
  ): Promise<Stripe.Refund | null> {
    try {
      const refundData: Stripe.RefundCreateParams = {
        payment_intent: paymentIntentId,
        reason: reason || 'requested_by_customer',
      };

      if (amount) {
        refundData.amount = Math.round(amount * 100);
      }

      const refund = await this.stripe.refunds.create(refundData);
      return refund;
    } catch (error) {
      console.error('Error creating refund:', error);
      return null;
    }
  }

  /**
   * Webhook handler per eventi Stripe
   */
  public async handleWebhook(payload: string, signature: string): Promise<boolean> {
    try {
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      if (!webhookSecret) {
        throw new Error('Webhook secret not configured');
      }

      const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);

      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
          break;
        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      return true;
    } catch (error) {
      console.error('Webhook error:', error);
      return false;
    }
  }

  /**
   * Gestisce il successo di un pagamento
   */
  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    try {
      // Aggiorna lo stato dell'ordine nel database
      const orderId = paymentIntent.metadata.orderId;
      if (orderId) {
        await this.db.query(
          'UPDATE orders SET status = $1, payment_intent_id = $2, paid_at = NOW() WHERE id = $3',
          ['paid', paymentIntent.id, orderId]
        );
      }

      console.log(`Payment succeeded for order: ${orderId}`);
    } catch (error) {
      console.error('Error handling payment succeeded:', error);
    }
  }

  /**
   * Gestisce il fallimento di un pagamento
   */
  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    try {
      const orderId = paymentIntent.metadata.orderId;
      if (orderId) {
        await this.db.query(
          'UPDATE orders SET status = $1, payment_intent_id = $2 WHERE id = $3',
          ['payment_failed', paymentIntent.id, orderId]
        );
      }

      console.log(`Payment failed for order: ${orderId}`);
    } catch (error) {
      console.error('Error handling payment failed:', error);
    }
  }

  /**
   * Gestisce la creazione di una subscription
   */
  private async handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
    try {
      console.log(`Subscription created: ${subscription.id}`);
      // Implementa logica per gestire nuove subscription
    } catch (error) {
      console.error('Error handling subscription created:', error);
    }
  }

  /**
   * Gestisce la cancellazione di una subscription
   */
  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    try {
      console.log(`Subscription deleted: ${subscription.id}`);
      // Implementa logica per gestire subscription cancellate
    } catch (error) {
      console.error('Error handling subscription deleted:', error);
    }
  }

  /**
   * Salva il customer ID nel database
   */
  private async saveCustomerId(email: string, customerId: string): Promise<void> {
    try {
      await this.db.query(
        'UPDATE users SET stripe_customer_id = $1 WHERE email = $2',
        [customerId, email]
      );
    } catch (error) {
      console.error('Error saving customer ID:', error);
    }
  }

  /**
   * Ottiene il customer ID dal database
   */
  public async getCustomerId(email: string): Promise<string | null> {
    try {
      const result = await this.db.query(
        'SELECT stripe_customer_id FROM users WHERE email = $1',
        [email]
      );

      return result.rows[0]?.stripe_customer_id || null;
    } catch (error) {
      console.error('Error getting customer ID:', error);
      return null;
    }
  }

  /**
   * Genera un link di pagamento
   */
  public async createPaymentLink(
    amount: number,
    currency: string = 'eur',
    description?: string
  ): Promise<string | null> {
    try {
      const paymentLink = await this.stripe.paymentLinks.create({
        line_items: [
          {
            price_data: {
              currency: currency,
              product_data: {
                name: description || 'Artistic Product',
              },
              unit_amount: Math.round(amount * 100),
            },
            quantity: 1,
          },
        ],
        after_completion: {
          type: 'redirect',
          redirect: {
            url: `${process.env.FRONTEND_URL}/payment-success`,
          },
        },
      });

      return paymentLink.url;
    } catch (error) {
      console.error('Error creating payment link:', error);
      return null;
    }
  }
}

