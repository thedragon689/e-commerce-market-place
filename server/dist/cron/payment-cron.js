"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentCronJob = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
class PaymentCronJob {
    constructor(paymentTrackingService) {
        this.isRunning = false;
        this.paymentTrackingService = paymentTrackingService;
    }
    start() {
        console.log('🔄 Starting Payment Cron Jobs...');
        node_cron_1.default.schedule('0 */6 * * *', async () => {
            if (this.isRunning) {
                console.log('⏭️  Cron job skipped - already running');
                return;
            }
            this.isRunning = true;
            console.log('🕐 Running bank transfers check cron job...');
            try {
                await this.paymentTrackingService.processBankTransfersCheck();
            }
            catch (error) {
                console.error('Error in bank transfers check cron:', error);
            }
            finally {
                this.isRunning = false;
            }
        });
        node_cron_1.default.schedule('0 * * * *', async () => {
            console.log('🕐 Running pending transactions check cron job...');
            try {
                await this.paymentTrackingService.checkPendingTransactions();
            }
            catch (error) {
                console.error('Error in pending transactions check cron:', error);
            }
        });
        console.log('✅ Payment Cron Jobs started');
    }
    async runManualCheck() {
        console.log('🔧 Running manual bank transfers check...');
        await this.paymentTrackingService.processBankTransfersCheck();
    }
}
exports.PaymentCronJob = PaymentCronJob;
//# sourceMappingURL=payment-cron.js.map