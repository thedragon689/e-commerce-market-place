import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { Pool } from 'pg';
import { PaymentService } from '../services/payment.service';

const router = Router();

// Inizializza pool PostgreSQL (dovresti passarlo da index.ts)
let pool: Pool;

export const initializePaymentAlternativeRoutes = (postgresPool: Pool) => {
  pool = postgresPool;
  const paymentService = PaymentService.getInstance(pool);
  
  return router;
};

/**
 * POST /api/payments/bank-transfer
 * Crea una transazione di pagamento con bonifico bancario
 */
router.post('/bank-transfer', authMiddleware, async (req: Request, res: Response) => {
  try {
    const {
      amount,
      currency = 'EUR',
      order_id,
      seller_id,
      seller_type,
      bank_name,
      account_holder,
      iban
    } = req.body;

    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validazione
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required and must be greater than 0'
      });
    }

    if (!order_id || !seller_id || !seller_type) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, seller ID, and seller type are required'
      });
    }

    const paymentService = PaymentService.getInstance(pool);
    const transaction = await paymentService.createBankTransferTransaction(
      userId,
      amount,
      currency,
      order_id,
      seller_id,
      seller_type,
      {
        iban: iban || '',
        bank_name: bank_name || '',
        account_holder: account_holder || ''
      }
    );

    res.status(201).json({
      success: true,
      message: 'Bank transfer transaction created successfully',
      data: {
        transaction: {
          id: transaction.id,
          transaction_reference: transaction.transaction_reference,
          amount: transaction.amount,
          currency: transaction.currency,
          payment_method: transaction.payment_method,
          payment_status: transaction.payment_status,
          iban: transaction.iban,
          created_at: transaction.created_at
        }
      }
    });
  } catch (error) {
    console.error('Error creating bank transfer transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * POST /api/payments/cash-on-delivery
 * Crea una transazione di pagamento in contanti
 */
router.post('/cash-on-delivery', authMiddleware, async (req: Request, res: Response) => {
  try {
    const {
      amount,
      currency = 'EUR',
      order_id,
      seller_id,
      seller_type,
      notes
    } = req.body;

    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validazione
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required and must be greater than 0'
      });
    }

    if (!order_id || !seller_id || !seller_type) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, seller ID, and seller type are required'
      });
    }

    const paymentService = PaymentService.getInstance(pool);
    const transaction = await paymentService.createCashOnDeliveryTransaction(
      userId,
      amount,
      currency,
      order_id,
      seller_id,
      seller_type,
      {
        additional_fee: 2.00,
        notes
      }
    );

    res.status(201).json({
      success: true,
      message: 'Cash on delivery transaction created successfully',
      data: {
        transaction: {
          id: transaction.id,
          transaction_reference: transaction.transaction_reference,
          amount: transaction.amount,
          total_with_fee: transaction.amount,
          fee: transaction.cash_on_delivery_fee,
          currency: transaction.currency,
          payment_method: transaction.payment_method,
          payment_status: transaction.payment_status,
          created_at: transaction.created_at
        }
      }
    });
  } catch (error) {
    console.error('Error creating cash on delivery transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * PUT /api/payments/:transactionId/confirm-bank-transfer
 * Conferma un bonifico bancario
 */
router.put('/:transactionId/confirm-bank-transfer', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { transactionId } = req.params;
    const { bank_reference, confirmation_date } = req.body;

    if (!bank_reference) {
      return res.status(400).json({
        success: false,
        message: 'Bank reference is required'
      });
    }

    const paymentService = PaymentService.getInstance(pool);
    const transaction = await paymentService.confirmBankTransfer(
      transactionId,
      bank_reference,
      confirmation_date ? new Date(confirmation_date) : undefined
    );

    res.json({
      success: true,
      message: 'Bank transfer confirmed successfully',
      data: {
        transaction: {
          id: transaction.id,
          transaction_reference: transaction.transaction_reference,
          payment_status: transaction.payment_status,
          bank_reference: transaction.bank_reference,
          bank_confirmation_date: transaction.bank_confirmation_date,
          confirmed_at: transaction.confirmed_at
        }
      }
    });
  } catch (error: any) {
    console.error('Error confirming bank transfer:', error);
    
    if (error.message === 'Transaction not found') {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/payments/transactions
 * Ottieni tutte le transazioni dell'utente
 */
router.get('/transactions', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const paymentService = PaymentService.getInstance(pool);
    const transactions = await paymentService.getUserTransactions(userId);

    res.json({
      success: true,
      data: {
        transactions: transactions.map(t => ({
          id: t.id,
          transaction_reference: t.transaction_reference,
          payment_method: t.payment_method,
          payment_status: t.payment_status,
          amount: t.amount,
          currency: t.currency,
          created_at: t.created_at,
          completed_at: t.completed_at
        }))
      }
    });
  } catch (error) {
    console.error('Error retrieving transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/payments/:transactionId
 * Ottieni una transazione specifica
 */
router.get('/:transactionId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { transactionId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const paymentService = PaymentService.getInstance(pool);
    const transaction = await paymentService.getTransaction(transactionId);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Verifica che l'utente sia il proprietario
    if (transaction.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { transaction }
    });
  } catch (error) {
    console.error('Error retrieving transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;

