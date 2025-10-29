import { Pool } from 'pg';
export interface PaymentTransaction {
    id: string;
    order_id?: string;
    user_id: string;
    seller_id?: string;
    seller_type?: 'company' | 'casual_seller';
    payment_method: 'card' | 'bank_transfer' | 'cash_on_delivery' | 'paypal' | 'stripe';
    payment_status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'cancelled';
    amount: number;
    currency: string;
    transaction_reference: string;
    payment_details?: any;
    iban?: string;
    bank_name?: string;
    account_holder?: string;
    bank_reference?: string;
    bank_confirmation_date?: Date;
    cash_on_delivery_fee?: number;
    stripe_payment_intent_id?: string;
    payment_provider_response?: any;
    created_at: Date;
    updated_at: Date;
    completed_at?: Date;
    confirmed_at?: Date;
}
export interface BankTransferData {
    iban: string;
    bank_name: string;
    account_holder: string;
}
export interface CashOnDeliveryData {
    additional_fee: number;
    notes?: string;
}
export declare class PaymentService {
    private pool;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): PaymentService;
    private generateTransactionReference;
    private generateIban;
    createBankTransferTransaction(userId: string, amount: number, currency: string, orderId: string, sellerId: string, sellerType: 'company' | 'casual_seller', bankData: BankTransferData): Promise<PaymentTransaction>;
    createCashOnDeliveryTransaction(userId: string, amount: number, currency: string, orderId: string, sellerId: string, sellerType: 'company' | 'casual_seller', cashData: CashOnDeliveryData): Promise<PaymentTransaction>;
    confirmBankTransfer(transactionId: string, bankReference: string, confirmationDate?: Date): Promise<PaymentTransaction>;
    private trackPaymentStatus;
    private notifySeller;
    getUserTransactions(userId: string): Promise<PaymentTransaction[]>;
    getTransaction(transactionId: string): Promise<PaymentTransaction | null>;
    updateTransactionStatus(transactionId: string, newStatus: PaymentTransaction['payment_status'], performedBy?: string): Promise<PaymentTransaction>;
}
//# sourceMappingURL=payment.service.d.ts.map