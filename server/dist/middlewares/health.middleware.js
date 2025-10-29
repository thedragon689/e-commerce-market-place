"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthMiddleware = void 0;
const database_service_1 = require("../services/database.service");
class HealthMiddleware {
    constructor() {
        this.startTime = Date.now();
    }
    static getInstance() {
        if (!HealthMiddleware.instance) {
            HealthMiddleware.instance = new HealthMiddleware();
        }
        return HealthMiddleware.instance;
    }
    async healthCheck(req, res, next) {
        try {
            const healthResult = {
                status: 'healthy',
                timestamp: new Date().toISOString(),
                uptime: Date.now() - this.startTime,
                memory: this.getMemoryUsage(),
                database: await this.checkDatabase(),
                services: await this.checkServices()
            };
            const isDatabaseHealthy = healthResult.database.status === 'connected';
            const areServicesHealthy = Object.values(healthResult.services).every(service => service.status === 'up');
            if (!isDatabaseHealthy || !areServicesHealthy) {
                healthResult.status = 'unhealthy';
                res.status(503);
            }
            else {
                res.status(200);
            }
            res.json(healthResult);
        }
        catch (error) {
            res.status(503).json({
                status: 'unhealthy',
                timestamp: new Date().toISOString(),
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async readinessCheck(req, res, next) {
        try {
            const dbStatus = await this.checkDatabase();
            if (dbStatus.status === 'connected') {
                res.status(200).json({
                    status: 'ready',
                    timestamp: new Date().toISOString(),
                    database: dbStatus
                });
            }
            else {
                res.status(503).json({
                    status: 'not ready',
                    timestamp: new Date().toISOString(),
                    database: dbStatus
                });
            }
        }
        catch (error) {
            res.status(503).json({
                status: 'not ready',
                timestamp: new Date().toISOString(),
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async livenessCheck(req, res, next) {
        res.status(200).json({
            status: 'alive',
            timestamp: new Date().toISOString(),
            uptime: Date.now() - this.startTime
        });
    }
    getMemoryUsage() {
        const usage = process.memoryUsage();
        const total = usage.heapTotal;
        const used = usage.heapUsed;
        return {
            used: Math.round(used / 1024 / 1024),
            total: Math.round(total / 1024 / 1024),
            percentage: Math.round((used / total) * 100)
        };
    }
    async checkDatabase() {
        const startTime = Date.now();
        try {
            const dbService = database_service_1.DatabaseService.getInstance();
            await dbService.testConnection();
            return {
                status: 'connected',
                responseTime: Date.now() - startTime
            };
        }
        catch (error) {
            return {
                status: 'disconnected',
                responseTime: Date.now() - startTime
            };
        }
    }
    async checkServices() {
        const services = {};
        services.redis = await this.checkRedis();
        services.email = await this.checkEmailService();
        services.storage = await this.checkFileStorage();
        return services;
    }
    async checkRedis() {
        return { status: 'up', responseTime: 1 };
    }
    async checkEmailService() {
        return { status: 'up', responseTime: 1 };
    }
    async checkFileStorage() {
        return { status: 'up', responseTime: 1 };
    }
}
exports.HealthMiddleware = HealthMiddleware;
//# sourceMappingURL=health.middleware.js.map