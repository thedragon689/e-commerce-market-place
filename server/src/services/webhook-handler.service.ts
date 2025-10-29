import { Pool } from 'pg';
import { StripeConnectService } from './stripe-connect.service';
import { PayPalCommerceService } from './paypal-commerce.service';
import { ReturnService } from './return.service';
import { CommissionService } from './commission.service';

export class WebhookHandlerService {
  private pool: Pool;
  private stripeService: StripeConnectService;
  private paypalService: PayPalCommerceService;
  private returnService: ReturnService;
  private commissionService: CommissionService;

  constructor(pool: Pool) {
    this.pool = pool;
    this.stripeService = StripeConnectService.getInstance();
    this.paypalService = PayPalCommerceService.getInstance(pool);
    this.returnService = ReturnService.getInstance(pool);
    this.commissionService = CommissionService.getInstance(pool);
  }

  /**
   * Gestisce webhook Stripe
   */
  public async handleStripeWebhook(
    eventType: string,
    data: any
  ): Promise<void> {
    switch (eventType) {
      case 'checkout.session.completed':
        await this.handleStripeCheckoutCompleted(data);
        break;

      case 'payment_intent.succeeded':
        await this.handleStripePaymentSucceeded(data);
        break;

      case 'charge.refunded':
        await this.handleStripeRefund(data);
        break;

      case 'transfer.paid':
        await this.handleStripePayoutCompleted(data);
        break;

      default:
        console.log(`Unhandled Stripe event: ${eventType}`);
    }
  }

  /**
   * Gestisce webhook PayPal
   */
  public async handlePayPalWebhook(
    eventType: string,
    data: any
  ): Promise<void> {
    switch (eventType) {
      case 'CHECKOUT.ORDER.COMPLETED':
        await this.handlePayPalCheckoutCompleted(data);
        break;

      case 'PAYMENT.CAPTURE.COMPLETED':
        await this.handlePayPalPaymentCompleted(data);
        break;

      case 'PAYMENT.CAPTURE.REFUNDED':
        await this.handlePayPalRefund(data);
        break;

      default:
        console.log(`Unhandled PayPal event: ${eventType}`);
    }
  }

  /**
   * Gestisce completamento checkout Stripe
   */
  private async handleStripeCheckoutCompleted(data: any): Promise<void> {
    const { id, metadata } = data.object;
    
    if (metadata.orderId) {
      // Aggiorna stato ordine
      await this.pool.query(
        'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['confirmed', metadata.orderId]
      );

      // Crea commissioni per il venditore
      if (metadata.sellerId && metadata.productId && metadata.categoryId) {
        await this.commissionService.createOrderCommission(
          metadata.orderId,
          metadata.sellerId,
          metadata.sellerType || 'casual_seller',
          metadata.productId,
          metadata.categoryId,
          parseFloat(metadata.amount),
          parseInt(metadata.quantity),
          metadata.tierId || 'casual_seller'
        );
      }

      console.log(`Order ${metadata.orderId} confirmed via Stripe checkout`);
    }
  }

  /**
   * Gestisce pagamento completato Stripe
   */
  private async handleStripePaymentSucceeded(data: any): Promise<void> {
    const { id, metadata } = data.object;
    
    // Marca commissione come pagata se applicabile
    if (metadata.commissionId) {
      await this.commissionService.markCommissionPaid(metadata.commissionId);
    }

    console.log(`Payment intent ${id} succeeded`);
  }

  /**
   * Gestisce rimborso Stripe
   */
  private async handleStripeRefund(data: any): Promise<void> {
    const { id, metadata } = data.object;

    if (metadata.returnRequestId) {
      // Processa rimborso completo
      const returnRequest = await this.pool.query(
        'SELECT * FROM return_requests WHERE id = $1',
        [metadata.returnRequestId]
      );

      if (returnRequest.rows.length > 0) {
        // Rimborsa commissione
        if (returnRequest.rows[0].commission_id) {
          await this.commissionService.refundCommission(returnRequest.rows[0].commission_id);
        }

        // Aggiorna stato reso
        await this.pool.query(
          'UPDATE return_requests SET status = $1, completed_at = CURRENT_TIMESTAMP WHERE id = $2',
          ['completed', metadata.returnRequestId]
        );

        console.log(`Refund completed for return request ${metadata.returnRequestId}`);
      }
    }
  }

  /**
   * Gestisce payout completato Stripe
   */
  private async handleStripePayoutCompleted(data: any): Promise<void> {
    const { destination, amount } = data.object;

    console.log(`Payout of €${(amount / 100).toFixed(2)} completed to ${destination}`);
    
    // Notifica venditore (se necessario)
    // await notifySellerPayoutCompleted(destination, amount);
  }

  /**
   * Gestisce completamento checkout PayPal
   */
  private async handlePayPalCheckoutCompleted(data: any): Promise<void> {
    const { orderId } = data.resource;

    // Aggiorna stato ordine
    await this.pool.query(
      'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['confirmed', orderId]
    );

    console.log(`Order ${orderId} confirmed via PayPal`);
  }

  /**
   * Gestisce pagamento completato PayPal
   */
  private async handlePayPalPaymentCompleted(data: any): Promise<void> {
    const { id } = data.resource;
    
    console.log(`PayPal payment ${id} completed`);
  }

  /**
   * Gestisce rimborso PayPal
   */
  private async handlePayPalRefund(data: any): Promise<void> {
    const { id } = data.resource;
    
    console.log(`PayPal refund ${id} completed`);
    // Similar logic to Stripe refund handling
  }

  /**
   * Genera nota di credito automaticamente per reso approvato
   */
  public async generateCreditNote(returnRequestId: string): Promise<string> {
    const returnRequest = await this.pool.query(
      'SELECT * FROM return_requests WHERE id = $1',
      [returnRequestId]
    );

    if (returnRequest.rows.length === 0) {
      throw new Error('Return request not found');
    }

    const req = returnRequest.rows[0];
    
    // Genera numero nota di credito
    const creditNoteNumber = `NC-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Salva nota di credito
    await this.pool.query(
      `INSERT INTO credit_notes (
        id, return_request_id, order_id, credit_note_number,
        amount, tax_rate, tax_amount, total_amount,
        reason, status, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)`,
      [
        `credit_${Date.now()}`,
        returnRequestId,
        req.order_id,
        creditNoteNumber,
        req.refund_amount,
        0.22, // IVA 22% standard Italia
        req.refund_amount * 0.22,
        req.refund_amount * 1.22,
        req.reason,
        'issued'
      ]
    );

    // Notifica venditore
    await this.pool.query(
      `INSERT INTO seller_notifications (
        id, seller_id, seller_type, notification_type,
        title, message, related_order_id, is_read, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`,
      [
        `notif_${Date.now()}`,
        req.seller_id,
        'casual_seller', // TODO: dinamico
        'credit_note_issued',
        'Nota di Credito Emessa',
        `Nota di credito ${creditNoteNumber} emessa per reso.`,
        req.order_id
      ]
    );

    return creditNoteNumber;
  }

  /**
   * Verifica signature webhook (sicurezza)
   */
  public verifyWebhookSignature(
    payload: string,
    signature: string,
    secret: string
  ): boolean {
    // TODO: Implementare verifica signature real per Stripe/PayPal
    return true; // Mock per ora
  }
}

