"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const health_middleware_1 = require("../middlewares/health.middleware");
const router = (0, express_1.Router)();
const healthMiddleware = health_middleware_1.HealthMiddleware.getInstance();
router.get('/health', (req, res, next) => {
    healthMiddleware.healthCheck(req, res, next);
});
router.get('/ready', (req, res, next) => {
    healthMiddleware.readinessCheck(req, res, next);
});
router.get('/live', (req, res, next) => {
    healthMiddleware.livenessCheck(req, res, next);
});
router.get('/metrics', (req, res) => {
    const metrics = {
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
        version: process.version,
        platform: process.platform,
        arch: process.arch
    };
    res.json(metrics);
});
exports.default = router;
//# sourceMappingURL=health.routes.js.map