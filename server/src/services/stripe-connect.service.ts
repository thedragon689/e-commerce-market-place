import Stripe from 'stripe';

export interface ConnectAccount {
  id: string;
  business_type: 'individual' | 'company';
  charges_enabled: boolean;
  payouts_enabled: boolean;
  country: string;
  email?: string;
  display_name?: string;
}

export class StripeConnectService {
  private stripe: Stripe | null;
  private static instance: StripeConnectService;

  private constructor() {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    this.stripe = stripeKey ? new Stripe(stripeKey, {
      apiVersion: '2024-11-20.acacia',
    }) : null;
  }

  public static getInstance(): StripeConnectService {
    if (!StripeConnectService.instance) {
      StripeConnectService.instance = new StripeConnectService();
    }
    return StripeConnectService.instance;
  }

  /**
   * Crea un account Connect (Express) per un venditore
   */
  public async createConnectAccount(email: string, country: string = 'IT'): Promise<ConnectAccount> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const account = await this.stripe.accounts.create({
        type: 'express',
        country,
        email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
      });

      return {
        id: account.id,
        business_type: account.type,
        charges_enabled: account.charges_enabled,
        payouts_enabled: account.payouts_enabled,
        country: account.country,
        email,
      };
    } catch (error) {
      console.error('Error creating Connect account:', error);
      throw error;
    }
  }

  /**
   * Crea account link per onboarding venditore
   */
  public async createAccountLink(accountId: string, returnUrl: string): Promise<{ url: string }> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const accountLink = await this.stripe.accountLinks.create({
        account: accountId,
        refresh_url: returnUrl,
        return_url: returnUrl,
        type: 'account_onboarding',
      });

      return { url: accountLink.url };
    } catch (error) {
      console.error('Error creating account link:', error);
      throw error;
    }
  }

  /**
   * Crea un Payment Intent con split per marketplace
   */
  public async createPaymentWithSplit(
    amount: number,
    currency: string,
    applicationFee: number,
    customerId: string,
    connectedAccountId: string,
    metadata: Record<string, string> = {}
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        customer: customerId,
        payment_method_types: ['card'],
        application_fee_amount: applicationFee,
        transfer_data: {
          destination: connectedAccountId,
        },
        metadata,
      });

      return {
        clientSecret: paymentIntent.client_secret!,
        paymentIntentId: paymentIntent.id,
      };
    } catch (error) {
      console.error('Error creating payment with split:', error);
      throw error;
    }
  }

  /**
   * Elabora rimborso con split
   */
  public async refundPayment(
    paymentIntentId: string,
    amount?: number,
    reason?: 'requested_by_customer' | 'duplicate' | 'fraudulent'
  ): Promise<Stripe.Refund> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount,
        reason,
        reverse_transfer: true,
        refund_application_fee: true,
      });

      return refund;
    } catch (error) {
      console.error('Error refunding payment:', error);
      throw error;
    }
  }

  /**
   * Elabora payout per venditore
   */
  public async createPayout(
    accountId: string,
    amount: number,
    currency: string = 'eur',
    description?: string
  ): Promise<Stripe.Transfer> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const transfer = await this.stripe.transfers.create({
        amount,
        currency,
        destination: accountId,
        description: description || 'ArtistHub Seller Payout',
      });

      return transfer;
    } catch (error) {
      console.error('Error creating payout:', error);
      throw error;
    }
  }

  /**
   * Ottieni dettagli account Connect
   */
  public async getConnectAccount(accountId: string): Promise<ConnectAccount> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const account = await this.stripe.accounts.retrieve(accountId);

      return {
        id: account.id,
        business_type: account.type,
        charges_enabled: account.charges_enabled,
        payouts_enabled: account.payouts_enabled,
        country: account.country,
        email: 'email' in account ? account.email : undefined,
        display_name: 'display_name' in account ? account.display_name : undefined,
      };
    } catch (error) {
      console.error('Error retrieving Connect account:', error);
      throw error;
    }
  }

  /**
   * Ottieni link login per dashboard venditore
   */
  public async createLoginLink(accountId: string, returnUrl?: string): Promise<{ url: string }> {
    if (!this.stripe) {
      throw new Error('Stripe is not configured');
    }

    try {
      const loginLink = await this.stripe.accounts.createLoginLink(accountId, {
        return_url: returnUrl,
      });

      return { url: loginLink.url };
    } catch (error) {
      console.error('Error creating login link:', error);
      throw error;
    }
  }

  /**
   * Verifica se Stripe è configurato
   */
  public isConfigured(): boolean {
    return this.stripe !== null;
  }
}

