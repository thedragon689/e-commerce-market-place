import { Pool } from 'pg';
export interface MolliePayment {
    id: string;
    status: 'open' | 'paid' | 'expired' | 'failed' | 'cancelled' | 'pending';
    amount: {
        value: string;
        currency: string;
    };
    description: string;
    redirectUrl: string;
    _links: {
        checkout: {
            href: string;
        };
        dashboard: {
            href: string;
        };
    };
}
export declare class MollieService {
    private pool;
    private apiKey;
    private baseUrl;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): MollieService;
    createPayment(amount: number, currency: string, description: string, redirectUrl: string, metadata?: Record<string, any>): Promise<MolliePayment>;
    getPayment(paymentId: string): Promise<any>;
    createRefund(paymentId: string, amount?: number, description?: string): Promise<any>;
    getSupportedMethods(country?: string): string[];
    isConfigured(): boolean;
}
//# sourceMappingURL=mollie.service.d.ts.map