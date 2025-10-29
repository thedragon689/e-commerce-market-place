import { Pool } from 'pg';
export interface ProductDiscount {
    id: string;
    product_id: string;
    discount_type: 'percentage' | 'fixed' | 'black_friday' | 'seasonal';
    discount_value: number;
    is_black_friday: boolean;
    is_active: boolean;
    start_date: Date;
    end_date: Date;
    minimum_purchase_amount?: number;
    maximum_discount_amount?: number;
    usage_limit?: number;
    usage_count: number;
    campaign_name?: string;
    campaign_description?: string;
    promotion_code?: string;
    bf_year?: number;
    bf_deal_type?: 'early_bird' | 'flash_deal' | 'all_day';
    created_by: string;
    seller_type: 'company' | 'casual_seller';
    created_at: Date;
    updated_at: Date;
}
export interface DiscountApplication {
    id: string;
    discount_id: string;
    order_id?: string;
    user_id: string;
    product_id: string;
    original_price: number;
    discount_amount: number;
    final_price: number;
    applied_at: Date;
}
export declare class DiscountService {
    private pool;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): DiscountService;
    createProductDiscount(discount: Omit<ProductDiscount, 'id' | 'created_at' | 'updated_at' | 'usage_count'>): Promise<ProductDiscount>;
    createBlackFridayDiscount(productId: string, discountValue: number, startDate: Date, endDate: Date, createdBy: string, sellerType: 'company' | 'casual_seller', options?: {
        bfYear?: number;
        bfDealType?: 'early_bird' | 'flash_deal' | 'all_day';
        campaignName?: string;
        promotionCode?: string;
        usageLimit?: number;
    }): Promise<ProductDiscount>;
    getApplicableDiscount(productId: string, currentDate?: Date): Promise<ProductDiscount | null>;
    calculateDiscountedPrice(productId: string, originalPrice: number, currentDate?: Date): Promise<{
        discount: ProductDiscount | null;
        discountedPrice: number;
        discountAmount: number;
    }>;
    applyDiscount(discountId: string, orderId: string, userId: string, productId: string, originalPrice: number, discountAmount: number, finalPrice: number): Promise<DiscountApplication>;
    getSellerDiscounts(sellerId: string, sellerType: 'company' | 'casual_seller', includeInactive?: boolean): Promise<ProductDiscount[]>;
    getProductDiscounts(productId: string): Promise<ProductDiscount[]>;
    updateDiscount(discountId: string, updates: Partial<ProductDiscount>): Promise<ProductDiscount>;
    deleteDiscount(discountId: string): Promise<void>;
    getBlackFridayStats(sellerId: string, sellerType: 'company' | 'casual_seller', year?: number): Promise<{
        total_discounts: number;
        active_discounts: number;
        total_products_on_sale: number;
        total_discount_value: number;
        average_discount: number;
    }>;
}
//# sourceMappingURL=discount.service.d.ts.map