import { Pool } from 'pg';
export interface ReturnRequest {
    id: string;
    order_id: string;
    order_item_id: string;
    user_id: string;
    seller_id: string;
    product_id: string;
    reason: 'defective' | 'not_as_described' | 'wrong_item' | 'changed_mind' | 'other';
    reason_details?: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'cancelled';
    quantity: number;
    original_price: number;
    refund_amount: number;
    return_shipping_label?: string;
    tracking_number?: string;
    seller_notes?: string;
    admin_notes?: string;
    created_at: Date;
    updated_at: Date;
    approved_at?: Date;
    completed_at?: Date;
}
export interface ReturnStatusUpdate {
    request_id: string;
    new_status: ReturnRequest['status'];
    performed_by: string;
    notes?: string;
    timestamp: Date;
}
export declare class ReturnService {
    private pool;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): ReturnService;
    createReturnRequest(orderId: string, userId: string, sellerId: string, productId: string, orderItemId: string, reason: ReturnRequest['reason'], quantity: number, originalPrice: number, reasonDetails?: string): Promise<ReturnRequest>;
    approveReturn(returnId: string, sellerId: string, sellerNotes?: string, shippingLabel?: string): Promise<ReturnRequest>;
    rejectReturn(returnId: string, sellerId: string, reason: string): Promise<ReturnRequest>;
    processRefund(returnId: string, adminId: string): Promise<ReturnRequest>;
    getSellerReturns(sellerId: string, status?: ReturnRequest['status']): Promise<ReturnRequest[]>;
    getUserReturns(userId: string, status?: ReturnRequest['status']): Promise<ReturnRequest[]>;
    private executeRefund;
    private notifySellerReturnRequest;
    private notifyUserReturnApproved;
    private notifyUserReturnRejected;
    private notifyUserRefundProcessed;
}
//# sourceMappingURL=return.service.d.ts.map