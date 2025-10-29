import { Pool } from 'pg';
import { PaymentService } from './payment.service';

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

export class PaymentTrackingService {
  private pool: Pool;
  private paymentService: PaymentService;
  private static instance: PaymentTrackingService;

  private constructor(pool: Pool) {
    this.pool = pool;
    this.paymentService = PaymentService.getInstance(pool);
  }

  public static getInstance(pool?: Pool): PaymentTrackingService {
    if (!PaymentTrackingService.instance && pool) {
      PaymentTrackingService.instance = new PaymentTrackingService(pool);
    }
    return PaymentTrackingService.instance;
  }

  /**
   * Ottieni lo storico completo di tracking per una transazione
   */
  public async getTransactionTracking(transactionId: string): Promise<PaymentTracking[]> {
    const result = await this.pool.query(
      'SELECT * FROM payment_tracking WHERE transaction_id = $1 ORDER BY created_at ASC',
      [transactionId]
    );
    
    return result.rows as PaymentTracking[];
  }

  /**
   * Cron job per verificare e aggiornare lo stato dei bonifici
   */
  public async processBankTransfersCheck(): Promise<void> {
    console.log('🔍 Starting bank transfers check...');
    
    try {
      // Trova tutti i bonifici pending più vecchi di 48 ore
      const pendingTransfers = await this.pool.query(
        `SELECT * FROM payment_transactions 
         WHERE payment_method = 'bank_transfer' 
         AND payment_status = 'pending'
         AND created_at < NOW() - INTERVAL '48 hours'`
      );

      console.log(`Found ${pendingTransfers.rows.length} pending bank transfers to check`);

      for (const transaction of pendingTransfers.rows) {
        // Simula verifica bonifico (in produzione, integreresti con banche reali)
        const hasBeenPaid = Math.random() > 0.7; // 30% di probabilità che sia stato pagato

        if (hasBeenPaid) {
          // Genera riferimento bonifico simulato
          const bankReference = `BANK-REF-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
          
          // Conferma il bonifico
          await this.paymentService.confirmBankTransfer(
            transaction.id,
            bankReference,
            new Date()
          );
          
          console.log(`✅ Bank transfer confirmed: ${transaction.transaction_reference}`);
        }
      }
    } catch (error) {
      console.error('Error processing bank transfers check:', error);
    }
  }

  /**
   * Verifica lo stato di tutte le transazioni in attesa
   */
  public async checkPendingTransactions(): Promise<void> {
    console.log('🔍 Checking pending transactions...');
    
    try {
      const pendingTransactions = await this.pool.query(
        `SELECT * FROM payment_transactions 
         WHERE payment_status IN ('pending', 'processing')`
      );

      console.log(`Found ${pendingTransactions.rows.length} pending transactions`);

      for (const transaction of pendingTransactions.rows) {
        // Log dello stato corrente
        console.log(`Transaction ${transaction.transaction_reference}: ${transaction.payment_status}`);
        
        // Qui potresti integrare con gateway di pagamento esterni
        // per verificare lo stato reale delle transazioni
      }
    } catch (error) {
      console.error('Error checking pending transactions:', error);
    }
  }

  /**
   * Ottieni statistiche sui pagamenti
   */
  public async getPaymentStatistics(): Promise<{
    total: number;
    pending: number;
    completed: number;
    failed: number;
    total_amount: number;
  }> {
    const result = await this.pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN payment_status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) as failed,
        SUM(amount) as total_amount
      FROM payment_transactions
      WHERE created_at >= NOW() - INTERVAL '30 days'
    `);

    const stats = result.rows[0];
    
    return {
      total: parseInt(stats.total),
      pending: parseInt(stats.pending),
      completed: parseInt(stats.completed),
      failed: parseInt(stats.failed),
      total_amount: parseFloat(stats.total_amount || 0)
    };
  }

  /**
   * Ottieni transazioni per metodo di pagamento
   */
  public async getTransactionsByPaymentMethod(): Promise<{
    card: number;
    bank_transfer: number;
    cash_on_delivery: number;
    stripe: number;
  }> {
    const result = await this.pool.query(`
      SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(amount) as total_amount
      FROM payment_transactions
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY payment_method
    `);

    const stats = {
      card: 0,
      bank_transfer: 0,
      cash_on_delivery: 0,
      stripe: 0
    };

    result.rows.forEach((row: any) => {
      if (stats.hasOwnProperty(row.payment_method)) {
        stats[row.payment_method as keyof typeof stats] = parseInt(row.count);
      }
    });

    return stats;
  }
}

