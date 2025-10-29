"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscountService = void 0;
const uuid_1 = require("uuid");
class DiscountService {
    constructor(pool) {
        this.pool = pool;
    }
    static getInstance(pool) {
        if (!DiscountService.instance && pool) {
            DiscountService.instance = new DiscountService(pool);
        }
        return DiscountService.instance;
    }
    async createProductDiscount(discount) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const discountId = (0, uuid_1.v4)();
            const query = `
        INSERT INTO product_discounts (
          id, product_id, discount_type, discount_value, is_black_friday,
          is_active, start_date, end_date, minimum_purchase_amount,
          maximum_discount_amount, usage_limit, campaign_name, campaign_description,
          promotion_code, bf_year, bf_deal_type, created_by, seller_type
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18
        ) RETURNING *
      `;
            const result = await client.query(query, [
                discountId,
                discount.product_id,
                discount.discount_type,
                discount.discount_value,
                discount.is_black_friday,
                discount.is_active,
                discount.start_date,
                discount.end_date,
                discount.minimum_purchase_amount,
                discount.maximum_discount_amount,
                discount.usage_limit,
                discount.campaign_name,
                discount.campaign_description,
                discount.promotion_code,
                discount.bf_year,
                discount.bf_deal_type,
                discount.created_by,
                discount.seller_type
            ]);
            await client.query('COMMIT');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error creating product discount:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async createBlackFridayDiscount(productId, discountValue, startDate, endDate, createdBy, sellerType, options) {
        return await this.createProductDiscount({
            product_id: productId,
            discount_type: 'black_friday',
            discount_value: discountValue,
            is_black_friday: true,
            is_active: true,
            start_date: startDate,
            end_date: endDate,
            campaign_name: options?.campaignName || `Black Friday ${new Date().getFullYear()}`,
            promotion_code: options?.promotionCode,
            bf_year: options?.bfYear || new Date().getFullYear(),
            bf_deal_type: options?.bfDealType || 'all_day',
            usage_limit: options?.usageLimit,
            created_by: createdBy,
            seller_type: sellerType
        });
    }
    async getApplicableDiscount(productId, currentDate = new Date()) {
        const query = `
      SELECT * FROM product_discounts
      WHERE product_id = $1
        AND is_active = TRUE
        AND start_date <= $2
        AND end_date >= $2
      ORDER BY discount_value DESC
      LIMIT 1
    `;
        const result = await this.pool.query(query, [productId, currentDate]);
        if (result.rows.length === 0) {
            return null;
        }
        const discount = result.rows[0];
        if (discount.usage_limit && discount.usage_count >= discount.usage_limit) {
            return null;
        }
        return discount;
    }
    async calculateDiscountedPrice(productId, originalPrice, currentDate = new Date()) {
        const discount = await this.getApplicableDiscount(productId, currentDate);
        if (!discount) {
            return { discount: null, discountedPrice: originalPrice, discountAmount: 0 };
        }
        let discountAmount = 0;
        if (discount.discount_type === 'percentage') {
            discountAmount = (originalPrice * discount.discount_value) / 100;
        }
        else if (discount.discount_type === 'fixed') {
            discountAmount = discount.discount_value;
        }
        else if (discount.discount_type === 'black_friday') {
            discountAmount = (originalPrice * discount.discount_value) / 100;
        }
        if (discount.maximum_discount_amount && discountAmount > discount.maximum_discount_amount) {
            discountAmount = discount.maximum_discount_amount;
        }
        const discountedPrice = Math.max(0, originalPrice - discountAmount);
        return {
            discount,
            discountedPrice: parseFloat(discountedPrice.toFixed(2)),
            discountAmount: parseFloat(discountAmount.toFixed(2))
        };
    }
    async applyDiscount(discountId, orderId, userId, productId, originalPrice, discountAmount, finalPrice) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const applicationId = (0, uuid_1.v4)();
            const result = await client.query(`INSERT INTO discount_applications (
          id, discount_id, order_id, user_id, product_id,
          original_price, discount_amount, final_price
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`, [
                applicationId,
                discountId,
                orderId,
                userId,
                productId,
                originalPrice,
                discountAmount,
                finalPrice
            ]);
            await client.query('UPDATE product_discounts SET usage_count = usage_count + 1 WHERE id = $1', [discountId]);
            await client.query('COMMIT');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error applying discount:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async getSellerDiscounts(sellerId, sellerType, includeInactive = false) {
        const query = includeInactive
            ? 'SELECT * FROM product_discounts WHERE created_by = $1 AND seller_type = $2 ORDER BY created_at DESC'
            : 'SELECT * FROM product_discounts WHERE created_by = $1 AND seller_type = $2 AND is_active = TRUE ORDER BY created_at DESC';
        const result = await this.pool.query(query, [sellerId, sellerType]);
        return result.rows;
    }
    async getProductDiscounts(productId) {
        const result = await this.pool.query('SELECT * FROM product_discounts WHERE product_id = $1 ORDER BY created_at DESC', [productId]);
        return result.rows;
    }
    async updateDiscount(discountId, updates) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const allowedFields = [
                'discount_type', 'discount_value', 'is_active', 'start_date', 'end_date',
                'minimum_purchase_amount', 'maximum_discount_amount', 'usage_limit',
                'campaign_name', 'campaign_description', 'promotion_code'
            ];
            const updateFields = [];
            const values = [];
            let paramCount = 1;
            for (const [key, value] of Object.entries(updates)) {
                if (allowedFields.includes(key)) {
                    updateFields.push(`${key} = $${paramCount}`);
                    values.push(value);
                    paramCount++;
                }
            }
            if (updateFields.length === 0) {
                throw new Error('No valid fields to update');
            }
            updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
            values.push(discountId);
            const query = `UPDATE product_discounts SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
            const result = await client.query(query, values);
            await client.query('COMMIT');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error updating discount:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async deleteDiscount(discountId) {
        await this.pool.query('DELETE FROM product_discounts WHERE id = $1', [discountId]);
    }
    async getBlackFridayStats(sellerId, sellerType, year) {
        const yearFilter = year ? `AND bf_year = ${year}` : '';
        const result = await this.pool.query(`
      SELECT 
        COUNT(*) as total_discounts,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active_discounts,
        COUNT(DISTINCT product_id) as total_products,
        SUM(discount_value) as total_discount_value,
        AVG(discount_value) as average_discount
      FROM product_discounts
      WHERE created_by = $1 
        AND seller_type = $2 
        AND is_black_friday = TRUE
        ${yearFilter}
    `, [sellerId, sellerType]);
        return result.rows[0];
    }
}
exports.DiscountService = DiscountService;
//# sourceMappingURL=discount.service.js.map