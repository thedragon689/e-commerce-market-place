import { Pool } from 'pg';
export interface PaymentTracking {
    id: string;
    transaction_id: string;
    status: string;
    status_message: string;
    previous_status?: string;
    performed_by: string;
    metadata?: any;
    created_at: Date;
}
export declare class PaymentTrackingService {
    private pool;
    private paymentService;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): PaymentTrackingService;
    getTransactionTracking(transactionId: string): Promise<PaymentTracking[]>;
    processBankTransfersCheck(): Promise<void>;
    checkPendingTransactions(): Promise<void>;
    getPaymentStatistics(): Promise<{
        total: number;
        pending: number;
        completed: number;
        failed: number;
        total_amount: number;
    }>;
    getTransactionsByPaymentMethod(): Promise<{
        card: number;
        bank_transfer: number;
        cash_on_delivery: number;
        stripe: number;
    }>;
}
//# sourceMappingURL=payment-tracking.service.d.ts.map