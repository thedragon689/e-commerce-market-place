import { Pool } from 'pg';
import { CommissionTier, ProductCategoryCommission } from '../../../lib/commissionStructure';
export interface OrderCommission {
    id: string;
    order_id: string;
    seller_id: string;
    seller_type: 'company' | 'casual_seller';
    tier_id: string;
    category_id: string;
    product_id: string;
    product_price: number;
    quantity: number;
    commission_percent: number;
    commission_amount: number;
    platform_fee: number;
    net_amount: number;
    applied_tier: CommissionTier;
    applied_category: ProductCategoryCommission;
    status: 'pending' | 'approved' | 'paid' | 'refunded';
    payment_date?: Date;
    created_at: Date;
    updated_at: Date;
}
export interface SellerEarningsSummary {
    seller_id: string;
    seller_type: string;
    total_orders: number;
    total_sales: number;
    total_commissions: number;
    total_earnings: number;
    pending_earnings: number;
    paid_earnings: number;
    period: 'daily' | 'weekly' | 'monthly' | 'all_time';
}
export declare class CommissionService {
    private pool;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): CommissionService;
    createOrderCommission(orderId: string, sellerId: string, sellerType: 'company' | 'casual_seller', productId: string, categoryId: string, productPrice: number, quantity: number, tierId?: string): Promise<OrderCommission>;
    approveCommission(commissionId: string): Promise<OrderCommission>;
    markCommissionPaid(commissionId: string, paymentDate?: Date): Promise<OrderCommission>;
    refundCommission(commissionId: string): Promise<OrderCommission>;
    getSellerEarnings(sellerId: string, period?: 'daily' | 'weekly' | 'monthly' | 'all_time'): Promise<SellerEarningsSummary>;
    getSellerCommissions(sellerId: string, status?: OrderCommission['status']): Promise<OrderCommission[]>;
    getAvailableTiers(): CommissionTier[];
    getCategoryCommissions(): ProductCategoryCommission[];
    calculateOrderCommission(tierId: string, categoryId: string, productPrice: number): {
        commissionPercent: number;
        commissionAmount: number;
        netAmount: number;
        appliedTier: CommissionTier;
        appliedCategory: ProductCategoryCommission;
    };
    private notifySellerEarningPaid;
    private notifySellerEarningRefunded;
    private getDateFilter;
}
//# sourceMappingURL=commission.service.d.ts.map