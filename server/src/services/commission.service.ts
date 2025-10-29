import { v4 as uuidv4 } from 'uuid';
import { Pool } from 'pg';
import { 
  CommissionTier, 
  ProductCategoryCommission, 
  sellerTiers, 
  categoryCommissions, 
  calculateCommission 
} from '../../../lib/commissionStructure';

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

export class CommissionService {
  private pool: Pool;
  private static instance: CommissionService;

  private constructor(pool: Pool) {
    this.pool = pool;
  }

  public static getInstance(pool?: Pool): CommissionService {
    if (!CommissionService.instance && pool) {
      CommissionService.instance = new CommissionService(pool);
    }
    return CommissionService.instance;
  }

  /**
   * Crea una commissione per un ordine
   */
  public async createOrderCommission(
    orderId: string,
    sellerId: string,
    sellerType: 'company' | 'casual_seller',
    productId: string,
    categoryId: string,
    productPrice: number,
    quantity: number,
    tierId: string = 'casual_seller'
  ): Promise<OrderCommission> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Calcola commissione
      const commissionData = calculateCommission(tierId, categoryId, productPrice);
      
      const commissionId = uuidv4();
      const query = `
        INSERT INTO order_commissions (
          id, order_id, seller_id, seller_type, tier_id, category_id,
          product_id, product_price, quantity, commission_percent,
          commission_amount, platform_fee, net_amount,
          applied_tier, applied_category, status,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
      
      const result = await client.query(query, [
        commissionId,
        orderId,
        sellerId,
        sellerType,
        tierId,
        categoryId,
        productId,
        productPrice,
        quantity,
        commissionData.commissionPercent,
        commissionData.commissionAmount * quantity,
        commissionData.commissionAmount * quantity,
        commissionData.netAmount * quantity,
        JSON.stringify(commissionData.appliedTier),
        JSON.stringify(commissionData.appliedCategory),
        'pending'
      ]);
      
      await client.query('COMMIT');
      return result.rows[0] as OrderCommission;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating order commission:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Approva una commissione per il pagamento
   */
  public async approveCommission(commissionId: string): Promise<OrderCommission> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE order_commissions 
        SET status = 'approved',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
      
      const result = await client.query(query, [commissionId]);
      
      if (result.rows.length === 0) {
        throw new Error('Commission not found');
      }
      
      await client.query('COMMIT');
      return result.rows[0] as OrderCommission;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error approving commission:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Marca commissione come pagata
   */
  public async markCommissionPaid(
    commissionId: string,
    paymentDate: Date = new Date()
  ): Promise<OrderCommission> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE order_commissions 
        SET status = 'paid',
            payment_date = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await client.query(query, [paymentDate, commissionId]);
      
      if (result.rows.length === 0) {
        throw new Error('Commission not found');
      }
      
      await client.query('COMMIT');
      
      // Notifica il venditore
      const commission = result.rows[0] as OrderCommission;
      await this.notifySellerEarningPaid(commission);
      
      return commission;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error marking commission paid:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Processa rimborso della commissione
   */
  public async refundCommission(commissionId: string): Promise<OrderCommission> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE order_commissions 
        SET status = 'refunded',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
      
      const result = await client.query(query, [commissionId]);
      
      if (result.rows.length === 0) {
        throw new Error('Commission not found');
      }
      
      await client.query('COMMIT');
      
      // Notifica il venditore
      const commission = result.rows[0] as OrderCommission;
      await this.notifySellerEarningRefunded(commission);
      
      return commission;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error refunding commission:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Ottieni riepilogo guadagni venditore
   */
  public async getSellerEarnings(
    sellerId: string,
    period: 'daily' | 'weekly' | 'monthly' | 'all_time' = 'all_time'
  ): Promise<SellerEarningsSummary> {
    const dateFilter = this.getDateFilter(period);
    
    const query = `
      SELECT 
        seller_id,
        seller_type,
        COUNT(*) as total_orders,
        SUM(product_price * quantity) as total_sales,
        SUM(commission_amount) as total_commissions,
        SUM(net_amount) as total_earnings,
        SUM(CASE WHEN status = 'paid' THEN net_amount ELSE 0 END) as paid_earnings,
        SUM(CASE WHEN status = 'approved' THEN net_amount ELSE 0 END) as pending_earnings
      FROM order_commissions
      WHERE seller_id = $1 ${dateFilter}
      GROUP BY seller_id, seller_type
    `;
    
    const result = await this.pool.query(query, [sellerId]);
    
    if (result.rows.length === 0) {
      return {
        seller_id: sellerId,
        seller_type: 'casual_seller',
        total_orders: 0,
        total_sales: 0,
        total_commissions: 0,
        total_earnings: 0,
        pending_earnings: 0,
        paid_earnings: 0,
        period
      };
    }
    
    return {
      ...result.rows[0],
      period
    } as SellerEarningsSummary;
  }

  /**
   * Ottieni tutte le commissioni di un venditore
   */
  public async getSellerCommissions(
    sellerId: string,
    status?: OrderCommission['status']
  ): Promise<OrderCommission[]> {
    let query = 'SELECT * FROM order_commissions WHERE seller_id = $1';
    const params: any[] = [sellerId];
    
    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await this.pool.query(query, params);
    return result.rows as OrderCommission[];
  }

  /**
   * Getter per i tier disponibili
   */
  public getAvailableTiers(): CommissionTier[] {
    return sellerTiers;
  }

  /**
   * Getter per le commissioni per categoria
   */
  public getCategoryCommissions(): ProductCategoryCommission[] {
    return categoryCommissions;
  }

  /**
   * Calcola commissione per un ordine (utilità)
   */
  public calculateOrderCommission(
    tierId: string,
    categoryId: string,
    productPrice: number
  ) {
    return calculateCommission(tierId, categoryId, productPrice);
  }

  /**
   * Notifica venditore per guadagno pagato
   */
  private async notifySellerEarningPaid(commission: OrderCommission): Promise<void> {
    try {
      const client = await this.pool.connect();
      
      await client.query(
        `INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type,
          title, message, related_order_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`,
        [
          uuidv4(),
          commission.seller_id,
          commission.seller_type,
          'payment_received',
          'Pagamento Ricevuto',
          `Hai ricevuto €${commission.net_amount.toFixed(2)} per l'ordine ${commission.order_id}`,
          commission.order_id
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating seller notification:', error);
    }
  }

  /**
   * Notifica venditore per rimborso
   */
  private async notifySellerEarningRefunded(commission: OrderCommission): Promise<void> {
    try {
      const client = await this.pool.connect();
      
      await client.query(
        `INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type,
          title, message, related_order_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`,
        [
          uuidv4(),
          commission.seller_id,
          commission.seller_type,
          'refund_processed',
          'Rimborso Processato',
          `Un rimborso di €${commission.net_amount.toFixed(2)} è stato processato per l'ordine ${commission.order_id}`,
          commission.order_id
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating seller notification:', error);
    }
  }

  /**
   * Helper per filtri data
   */
  private getDateFilter(period: string): string {
    switch (period) {
      case 'daily':
        return "AND DATE(created_at) = CURRENT_DATE";
      case 'weekly':
        return "AND created_at >= CURRENT_DATE - INTERVAL '7 days'";
      case 'monthly':
        return "AND created_at >= CURRENT_DATE - INTERVAL '30 days'";
      default:
        return '';
    }
  }
}

