import { v4 as uuidv4 } from 'uuid';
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

export class PaymentService {
  private pool: Pool;
  private static instance: PaymentService;

  private constructor(pool: Pool) {
    this.pool = pool;
  }

  public static getInstance(pool?: Pool): PaymentService {
    if (!PaymentService.instance && pool) {
      PaymentService.instance = new PaymentService(pool);
    }
    return PaymentService.instance;
  }

  /**
   * Genera un riferimento transazione univoco
   */
  private generateTransactionReference(): string {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  /**
   * Genera un IBAN fittizio per test
   */
  private generateIban(): string {
    const countryCode = 'IT';
    const checkDigits = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    const bankCode = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    const branchCode = Math.floor(Math.random() * 10000).toString().padStart(5, '0');
    const accountNumber = Math.floor(Math.random() * 100000000000000).toString().padStart(12, '0');
    
    return `${countryCode}${checkDigits}${bankCode}${branchCode}${accountNumber}`;
  }

  /**
   * Crea una transazione di pagamento con bonifico bancario
   */
  public async createBankTransferTransaction(
    userId: string,
    amount: number,
    currency: string,
    orderId: string,
    sellerId: string,
    sellerType: 'company' | 'casual_seller',
    bankData: BankTransferData
  ): Promise<PaymentTransaction> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const transactionId = uuidv4();
      const transactionReference = this.generateTransactionReference();
      const iban = this.generateIban();
      
      // Genera IBAN per il venditore (per display)
      const sellerIban = this.generateIban();
      
      const query = `
        INSERT INTO payment_transactions (
          id, order_id, user_id, seller_id, seller_type,
          payment_method, payment_status, amount, currency,
          transaction_reference, iban, bank_name, account_holder,
          payment_details, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
      
      const result = await client.query(query, [
        transactionId,
        orderId,
        userId,
        sellerId,
        sellerType,
        'bank_transfer',
        'pending',
        amount,
        currency,
        transactionReference,
        sellerIban,
        bankData.bank_name,
        bankData.account_holder,
        JSON.stringify({
          buyer_iban: bankData.iban,
          ...bankData
        })
      ]);
      
      await client.query('COMMIT');
      
      // Registra nel tracking
      await this.trackPaymentStatus(transactionId, 'pending', 'Bank transfer transaction created', 'system');
      
      return result.rows[0] as PaymentTransaction;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating bank transfer transaction:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Crea una transazione di pagamento in contanti
   */
  public async createCashOnDeliveryTransaction(
    userId: string,
    amount: number,
    currency: string,
    orderId: string,
    sellerId: string,
    sellerType: 'company' | 'casual_seller',
    cashData: CashOnDeliveryData
  ): Promise<PaymentTransaction> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const transactionId = uuidv4();
      const transactionReference = this.generateTransactionReference();
      const totalAmount = amount + cashData.additional_fee;
      
      const query = `
        INSERT INTO payment_transactions (
          id, order_id, user_id, seller_id, seller_type,
          payment_method, payment_status, amount, currency,
          transaction_reference, cash_on_delivery_fee,
          payment_details, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
      
      const result = await client.query(query, [
        transactionId,
        orderId,
        userId,
        sellerId,
        sellerType,
        'cash_on_delivery',
        'pending',
        totalAmount,
        currency,
        transactionReference,
        cashData.additional_fee,
        JSON.stringify(cashData)
      ]);
      
      await client.query('COMMIT');
      
      // Registra nel tracking
      await this.trackPaymentStatus(transactionId, 'pending', 'Cash on delivery order created', 'system');
      
      return result.rows[0] as PaymentTransaction;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating cash on delivery transaction:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Conferma un pagamento bonifico
   */
  public async confirmBankTransfer(
    transactionId: string,
    bankReference: string,
    confirmationDate?: Date
  ): Promise<PaymentTransaction> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE payment_transactions 
        SET payment_status = 'completed',
            bank_reference = $1,
            bank_confirmation_date = $2,
            confirmed_at = CURRENT_TIMESTAMP,
            completed_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;
      
      const result = await client.query(query, [
        bankReference,
        confirmationDate || new Date(),
        transactionId
      ]);
      
      if (result.rows.length === 0) {
        throw new Error('Transaction not found');
      }
      
      await client.query('COMMIT');
      
      // Registra nel tracking
      await this.trackPaymentStatus(transactionId, 'completed', 'Bank transfer confirmed by bank reference', 'system');
      
      // Notifica il venditore
      const transaction = result.rows[0] as PaymentTransaction;
      if (transaction.seller_id && transaction.seller_type) {
        await this.notifySeller(
          transaction.seller_id,
          transaction.seller_type,
          'payment_received',
          `Pagamento completato: ${transaction.transaction_reference}`,
          `Hai ricevuto un pagamento di €${transaction.amount} via bonifico bancario.`,
          transaction.order_id,
          undefined,
          transaction.id
        );
      }
      
      return transaction;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error confirming bank transfer:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Track del cambio stato pagamento
   */
  private async trackPaymentStatus(
    transactionId: string,
    status: string,
    message: string,
    performedBy: string
  ): Promise<void> {
    try {
      await this.pool.query(
        `INSERT INTO payment_tracking (id, transaction_id, status, status_message, performed_by)
         VALUES ($1, $2, $3, $4, $5)`,
        [uuidv4(), transactionId, status, message, performedBy]
      );
    } catch (error) {
      console.error('Error tracking payment status:', error);
    }
  }

  /**
   * Notifica il venditore
   */
  private async notifySeller(
    sellerId: string,
    sellerType: 'company' | 'casual_seller',
    notificationType: string,
    title: string,
    message: string,
    relatedOrderId?: string,
    relatedProductId?: string,
    transactionId?: string
  ): Promise<void> {
    try {
      const client = await this.pool.connect();
      
      await client.query(
        `INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type, 
          title, message, related_order_id, related_product_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE, CURRENT_TIMESTAMP)`,
        [
          uuidv4(),
          sellerId,
          sellerType,
          notificationType,
          title,
          message,
          relatedOrderId,
          relatedProductId
        ]
      );
      
      client.release();
    } catch (error) {
      console.error('Error creating seller notification:', error);
    }
  }

  /**
   * Ottieni tutte le transazioni di un utente
   */
  public async getUserTransactions(userId: string): Promise<PaymentTransaction[]> {
    const result = await this.pool.query(
      'SELECT * FROM payment_transactions WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    
    return result.rows as PaymentTransaction[];
  }

  /**
   * Ottieni una transazione specifica
   */
  public async getTransaction(transactionId: string): Promise<PaymentTransaction | null> {
    const result = await this.pool.query(
      'SELECT * FROM payment_transactions WHERE id = $1',
      [transactionId]
    );
    
    return result.rows.length > 0 ? result.rows[0] as PaymentTransaction : null;
  }

  /**
   * Aggiorna lo stato di una transazione
   */
  public async updateTransactionStatus(
    transactionId: string,
    newStatus: PaymentTransaction['payment_status'],
    performedBy: string = 'system'
  ): Promise<PaymentTransaction> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const query = `
        UPDATE payment_transactions 
        SET payment_status = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await client.query(query, [newStatus, transactionId]);
      
      if (result.rows.length === 0) {
        throw new Error('Transaction not found');
      }
      
      await client.query('COMMIT');
      
      // Track del cambio stato
      await this.trackPaymentStatus(
        transactionId,
        newStatus,
        `Status updated to ${newStatus}`,
        performedBy
      );
      
      return result.rows[0] as PaymentTransaction;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating transaction status:', error);
      throw error;
    } finally {
      client.release();
    }
  }
}

