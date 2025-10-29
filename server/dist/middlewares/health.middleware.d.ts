import { Request, Response, NextFunction } from 'express';
export interface HealthCheckResult {
    status: 'healthy' | 'unhealthy';
    timestamp: string;
    uptime: number;
    memory: {
        used: number;
        total: number;
        percentage: number;
    };
    database: {
        status: 'connected' | 'disconnected';
        responseTime: number;
    };
    services: {
        [key: string]: {
            status: 'up' | 'down';
            responseTime?: number;
        };
    };
}
export declare class HealthMiddleware {
    private static instance;
    private startTime;
    static getInstance(): HealthMiddleware;
    healthCheck(req: Request, res: Response, next: NextFunction): Promise<void>;
    readinessCheck(req: Request, res: Response, next: NextFunction): Promise<void>;
    livenessCheck(req: Request, res: Response, next: NextFunction): Promise<void>;
    private getMemoryUsage;
    private checkDatabase;
    private checkServices;
    private checkRedis;
    private checkEmailService;
    private checkFileStorage;
}
//# sourceMappingURL=health.middleware.d.ts.map