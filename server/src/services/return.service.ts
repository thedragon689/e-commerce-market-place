import { v4 as uuidv4 } from 'uuid';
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

export class ReturnService {
  private pool: Pool;
  private static instance: ReturnService;

  private constructor(pool: Pool) {
    this.pool = pool;
  }

  public static getInstance(pool?: Pool): ReturnService {
    if (!ReturnService.instance && pool) {
      ReturnService.instance = new ReturnService(pool);
    }
    return ReturnService.instance;
  }

  /**
   * Crea una richiesta di reso
   */
  public async createReturnRequest(
    orderId: string,
    userId: string,
    sellerId: string,
    productId: string,
    orderItemId: string,
    reason: ReturnRequest['reason'],
    quantity: number,
    originalPrice: number,
    reasonDetails?: string
  ): Promise<ReturnRequest> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Verifica che l'ordine esista e appartenga all'utente
      const orderResult = await client.query(
        'SELECT status, created_at FROM orders WHERE id = $1 AND user_id = $2',
        [orderId, userId]
      );
      
      if (orderResult.rows.length === 0) {
        throw new Error('Order not found or not owned by user');
      }
      
      const order = orderResult.rows[0];
      const orderDate = new Date(order.created_at);
      const daysSinceOrder = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24);
      
      // Verifica che sia passato meno di 30 giorni
      if (daysSinceOrder > 30) {
        throw new Error('Return request must be made within 30 days of delivery');
      }
      
      // Calcola importo rimborso
      const refundAmount = originalPrice * quantity;
      
      const returnId = uuidv4();
      const query = `
        INSERT INTO return_requests (
          id, order_id, order_item_id, user_id, seller_id, product_id,
          reason, reason_details, status, quantity,
          original_price, refund_amount, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
      
      const result = await client.query(query, [
        returnId,
        orderId,
        orderItemId,
        userId,
        sellerId,
        productId,
        reason,
        reasonDetails,
        'pending',
        quantity,
        originalPrice,
        refundAmount
      ]);
      
      await client.query('COMMIT');
      
      // Notifica il venditore
      await this.notifySellerReturnRequest(returnId, sellerId, orderId);
      
      return result.rows[0] as ReturnRequest;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating return request:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Approva una richiesta di reso
   */
  public async approveReturn(
    returnId: string,
    sellerId: string,
    sellerNotes?: string,
    shippingLabel?: string
  ): Promise<ReturnRequest> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Verifica che il reso appartenga al venditore
      const returnResult = await client.query(
        'SELECT * FROM return_requests WHERE id = $1 AND seller_id = $2',
        [returnId, sellerId]
      );
      
      if (returnResult.rows.length === 0) {
        throw new Error('Return request not found or not owned by seller');
      }
      
      const query = `
        UPDATE return_requests 
        SET status = 'approved',
            approved_at = CURRENT_TIMESTAMP,
            seller_notes = $1,
            return_shipping_label = $2,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;
      
      const result = await client.query(query, [
        sellerNotes,
        shippingLabel,
        returnId
      ]);
      
      await client.query('COMMIT');
      
      // Notifica l'utente
      const returnRequest = result.rows[0] as ReturnRequest;
      await this.notifyUserReturnApproved(returnRequest);
      
      return returnRequest;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error approving return:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Rifiuta una richiesta di reso
   */
  public async rejectReturn(
    returnId: string,
    sellerId: string,
    reason: string
  ): Promise<ReturnRequest> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE return_requests 
        SET status = 'rejected',
            seller_notes = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 AND seller_id = $3
        RETURNING *
      `;
      
      const result = await client.query(query, [reason, returnId, sellerId]);
      
      if (result.rows.length === 0) {
        throw new Error('Return request not found or not owned by seller');
      }
      
      await client.query('COMMIT');
      
      // Notifica l'utente
      const returnRequest = result.rows[0] as ReturnRequest;
      await this.notifyUserReturnRejected(returnRequest);
      
      return returnRequest;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error rejecting return:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Elabora il rimborso (admin/vendor)
   */
  public async processRefund(
    returnId: string,
    adminId: string
  ): Promise<ReturnRequest> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const returnQuery = await client.query(
        'SELECT * FROM return_requests WHERE id = $1',
        [returnId]
      );
      
      if (returnQuery.rows.length === 0) {
        throw new Error('Return request not found');
      }
      
      const returnRequest = returnQuery.rows[0] as ReturnRequest;
      
      if (returnRequest.status !== 'approved') {
        throw new Error('Return must be approved before processing refund');
      }
      
      const query = `
        UPDATE return_requests 
        SET status = 'completed',
            completed_at = CURRENT_TIMESTAMP,
            admin_notes = CONCAT(COALESCE(admin_notes, ''), '\nProcessed by: ', $1),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await client.query(query, [adminId, returnId]);
      
      await client.query('COMMIT');
      
      // Elabora il rimborso
      await this.executeRefund(returnRequest);
      
      // Notifica l'utente
      await this.notifyUserRefundProcessed(result.rows[0] as ReturnRequest);
      
      return result.rows[0] as ReturnRequest;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error processing refund:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Ottieni tutti i resi di un venditore
   */
  public async getSellerReturns(
    sellerId: string,
    status?: ReturnRequest['status']
  ): Promise<ReturnRequest[]> {
    let query = 'SELECT * FROM return_requests WHERE seller_id = $1';
    const params: any[] = [sellerId];
    
    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await this.pool.query(query, params);
    return result.rows as ReturnRequest[];
  }

  /**
   * Ottieni tutti i resi di un utente
   */
  public async getUserReturns(
    userId: string,
    status?: ReturnRequest['status']
  ): Promise<ReturnRequest[]> {
    let query = 'SELECT * FROM return_requests WHERE user_id = $1';
    const params: any[] = [userId];
    
    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await this.pool.query(query, params);
    return result.rows as ReturnRequest[];
  }

  /**
   * Esegue il rimborso
   */
  private async executeRefund(returnRequest: ReturnRequest): Promise<void> {
    // Qui implementeresti la logica di rimborso tramite Stripe, PayPal, ecc.
    console.log(`Processing refund of €${returnRequest.refund_amount} for return ${returnRequest.id}`);
    
    // TODO: Integrazione con sistema pagamenti
  }

  /**
   * Notifica venditore per nuova richiesta reso
   */
  private async notifySellerReturnRequest(
    returnId: string,
    sellerId: string,
    orderId: string
  ): Promise<void> {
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
          sellerId,
          'casual_seller', // TODO: dinamico
          'return_requested',
          'Nuova Richiesta di Reso',
          `Hai ricevuto una richiesta di reso per l'ordine ${orderId}.`,
          orderId
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating seller notification:', error);
    }
  }

  /**
   * Notifica utente per reso approvato
   */
  private async notifyUserReturnApproved(returnRequest: ReturnRequest): Promise<void> {
    try {
      const client = await this.pool.connect();
      
      await client.query(
        `INSERT INTO user_notifications (
          id, user_id, type, title, message, is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, CURRENT_TIMESTAMP)`,
        [
          uuidv4(),
          returnRequest.user_id,
          'return_approved',
          'Reso Approvato',
          `La tua richiesta di reso per l'ordine ${returnRequest.order_id} è stata approvata.`
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating user notification:', error);
    }
  }

  /**
   * Notifica utente per reso rifiutato
   */
  private async notifyUserReturnRejected(returnRequest: ReturnRequest): Promise<void> {
    try {
      const client = await this.pool.connect();
      
      await client.query(
        `INSERT INTO user_notifications (
          id, user_id, type, title, message, is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, CURRENT_TIMESTAMP)`,
        [
          uuidv4(),
          returnRequest.user_id,
          'return_rejected',
          'Reso Rifiutato',
          `La tua richiesta di reso per l'ordine ${returnRequest.order_id} è stata rifiutata: ${returnRequest.seller_notes}`
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating user notification:', error);
    }
  }

  /**
   * Notifica utente per rimborso processato
   */
  private async notifyUserRefundProcessed(returnRequest: ReturnRequest): Promise<void> {
    try {
      const client = await this.pool.connect();
      
      await client.query(
        `INSERT INTO user_notifications (
          id, user_id, type, title, message, is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, CURRENT_TIMESTAMP)`,
        [
          uuidv4(),
          returnRequest.user_id,
          'refund_processed',
          'Rimborso Processato',
          `Il tuo rimborso di €${returnRequest.refund_amount.toFixed(2)} è stato processato.`
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating user notification:', error);
    }
  }
}

