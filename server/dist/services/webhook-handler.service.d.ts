import { Pool } from 'pg';
export declare class WebhookHandlerService {
    private pool;
    private stripeService;
    private paypalService;
    private returnService;
    private commissionService;
    constructor(pool: Pool);
    handleStripeWebhook(eventType: string, data: any): Promise<void>;
    handlePayPalWebhook(eventType: string, data: any): Promise<void>;
    private handleStripeCheckoutCompleted;
    private handleStripePaymentSucceeded;
    private handleStripeRefund;
    private handleStripePayoutCompleted;
    private handlePayPalCheckoutCompleted;
    private handlePayPalPaymentCompleted;
    private handlePayPalRefund;
    generateCreditNote(returnRequestId: string): Promise<string>;
    verifyWebhookSignature(payload: string, signature: string, secret: string): boolean;
}
//# sourceMappingURL=webhook-handler.service.d.ts.map