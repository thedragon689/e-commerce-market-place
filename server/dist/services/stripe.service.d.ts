import Stripe from 'stripe';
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
export declare class StripeService {
    private static instance;
    private stripe;
    private db;
    private initialized;
    private constructor();
    private initializeStripe;
    private isStripeAvailable;
    static getInstance(): StripeService;
    isConfigured(): boolean;
    createCustomer(data: CreateCustomerData): Promise<Stripe.Customer>;
    createPaymentIntent(data: PaymentIntentData): Promise<PaymentResult>;
    confirmPaymentIntent(paymentIntentId: string): Promise<PaymentResult>;
    getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent | null>;
    createSetupIntent(customerId: string): Promise<PaymentResult>;
    getCustomerPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]>;
    createSubscription(customerId: string, priceId: string, metadata?: Record<string, string>): Promise<Stripe.Subscription | null>;
    cancelSubscription(subscriptionId: string): Promise<boolean>;
    createRefund(paymentIntentId: string, amount?: number, reason?: Stripe.RefundCreateParams.Reason): Promise<Stripe.Refund | null>;
    handleWebhook(payload: string, signature: string): Promise<boolean>;
    private handlePaymentSucceeded;
    private handlePaymentFailed;
    private handleSubscriptionCreated;
    private handleSubscriptionDeleted;
    private saveCustomerId;
    getCustomerId(email: string): Promise<string | null>;
    createPaymentLink(amount: number, currency?: string, description?: string): Promise<string | null>;
}
//# sourceMappingURL=stripe.service.d.ts.map