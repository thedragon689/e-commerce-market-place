import cron from 'node-cron';
import { PaymentTrackingService } from '../services/payment-tracking.service';

export class PaymentCronJob {
  private paymentTrackingService: PaymentTrackingService;
  private isRunning: boolean = false;

  constructor(paymentTrackingService: PaymentTrackingService) {
    this.paymentTrackingService = paymentTrackingService;
  }

  /**
   * Avvia tutti i cron job per i pagamenti
   */
  public start(): void {
    console.log('🔄 Starting Payment Cron Jobs...');

    // Cron job per verificare bonifici in attesa ogni 6 ore
    cron.schedule('0 */6 * * *', async () => {
      if (this.isRunning) {
        console.log('⏭️  Cron job skipped - already running');
        return;
      }
      
      this.isRunning = true;
      console.log('🕐 Running bank transfers check cron job...');
      
      try {
        await this.paymentTrackingService.processBankTransfersCheck();
      } catch (error) {
        console.error('Error in bank transfers check cron:', error);
      } finally {
        this.isRunning = false;
      }
    });

    // Cron job per verificare transazioni in attesa ogni ora
    cron.schedule('0 * * * *', async () => {
      console.log('🕐 Running pending transactions check cron job...');
      
      try {
        await this.paymentTrackingService.checkPendingTransactions();
      } catch (error) {
        console.error('Error in pending transactions check cron:', error);
      }
    });

    console.log('✅ Payment Cron Jobs started');
  }

  /**
   * Esegui manualmente il check bonifici (per test)
   */
  public async runManualCheck(): Promise<void> {
    console.log('🔧 Running manual bank transfers check...');
    await this.paymentTrackingService.processBankTransfersCheck();
  }
}

