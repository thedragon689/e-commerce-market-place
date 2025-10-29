import { Pool } from 'pg';
export interface PayPalConnectAccount {
    id: string;
    email: string;
    status: 'active' | 'pending' | 'restricted';
    capabilities: string[];
    links: {
        href: string;
        rel: string;
    }[];
}
export declare class PayPalCommerceService {
    private pool;
    private clientId;
    private clientSecret;
    private baseUrl;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): PayPalCommerceService;
    private getAccessToken;
    createPartnerAccount(email: string, country?: string): Promise<PayPalConnectAccount>;
    createOrderWithSplit(amount: number, currency: string, platformFee: number, applicationContext: {
        return_url: string;
        cancel_url: string;
    }): Promise<{
        id: string;
        approval_url: string;
    }>;
    captureOrder(orderId: string): Promise<any>;
    refundTransaction(captureId: string, amount?: number, reason?: string): Promise<any>;
    isConfigured(): boolean;
}
//# sourceMappingURL=paypal-commerce.service.d.ts.map