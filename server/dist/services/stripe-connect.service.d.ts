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
export declare class StripeConnectService {
    private stripe;
    private static instance;
    private constructor();
    static getInstance(): StripeConnectService;
    createConnectAccount(email: string, country?: string): Promise<ConnectAccount>;
    createAccountLink(accountId: string, returnUrl: string): Promise<{
        url: string;
    }>;
    createPaymentWithSplit(amount: number, currency: string, applicationFee: number, customerId: string, connectedAccountId: string, metadata?: Record<string, string>): Promise<{
        clientSecret: string;
        paymentIntentId: string;
    }>;
    refundPayment(paymentIntentId: string, amount?: number, reason?: 'requested_by_customer' | 'duplicate' | 'fraudulent'): Promise<Stripe.Refund>;
    createPayout(accountId: string, amount: number, currency?: string, description?: string): Promise<Stripe.Transfer>;
    getConnectAccount(accountId: string): Promise<ConnectAccount>;
    createLoginLink(accountId: string, returnUrl?: string): Promise<{
        url: string;
    }>;
    isConfigured(): boolean;
}
//# sourceMappingURL=stripe-connect.service.d.ts.map