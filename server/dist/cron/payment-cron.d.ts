import { PaymentTrackingService } from '../services/payment-tracking.service';
export declare class PaymentCronJob {
    private paymentTrackingService;
    private isRunning;
    constructor(paymentTrackingService: PaymentTrackingService);
    start(): void;
    runManualCheck(): Promise<void>;
}
//# sourceMappingURL=payment-cron.d.ts.map