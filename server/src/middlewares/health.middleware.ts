import { Request, Response, NextFunction } from 'express';
import { DatabaseService } from '../services/database.service';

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

export class HealthMiddleware {
  private static instance: HealthMiddleware;
  private startTime: number = Date.now();

  public static getInstance(): HealthMiddleware {
    if (!HealthMiddleware.instance) {
      HealthMiddleware.instance = new HealthMiddleware();
    }
    return HealthMiddleware.instance;
  }

  public async healthCheck(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const healthResult: HealthCheckResult = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: Date.now() - this.startTime,
        memory: this.getMemoryUsage(),
        database: await this.checkDatabase(),
        services: await this.checkServices()
      };

      // Determina lo stato generale
      const isDatabaseHealthy = healthResult.database.status === 'connected';
      const areServicesHealthy = Object.values(healthResult.services).every(
        service => service.status === 'up'
      );

      if (!isDatabaseHealthy || !areServicesHealthy) {
        healthResult.status = 'unhealthy';
        res.status(503);
      } else {
        res.status(200);
      }

      res.json(healthResult);
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  public async readinessCheck(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dbStatus = await this.checkDatabase();
      
      if (dbStatus.status === 'connected') {
        res.status(200).json({
          status: 'ready',
          timestamp: new Date().toISOString(),
          database: dbStatus
        });
      } else {
        res.status(503).json({
          status: 'not ready',
          timestamp: new Date().toISOString(),
          database: dbStatus
        });
      }
    } catch (error) {
      res.status(503).json({
        status: 'not ready',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  public async livenessCheck(req: Request, res: Response, next: NextFunction): Promise<void> {
    res.status(200).json({
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.startTime
    });
  }

  private getMemoryUsage() {
    const usage = process.memoryUsage();
    const total = usage.heapTotal;
    const used = usage.heapUsed;
    
    return {
      used: Math.round(used / 1024 / 1024), // MB
      total: Math.round(total / 1024 / 1024), // MB
      percentage: Math.round((used / total) * 100)
    };
  }

  private async checkDatabase(): Promise<{ status: 'connected' | 'disconnected'; responseTime: number }> {
    const startTime = Date.now();
    
    try {
      const dbService = DatabaseService.getInstance();
      await dbService.testConnection();
      
      return {
        status: 'connected',
        responseTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        status: 'disconnected',
        responseTime: Date.now() - startTime
      };
    }
  }

  private async checkServices(): Promise<{ [key: string]: { status: 'up' | 'down'; responseTime?: number } }> {
    const services: { [key: string]: { status: 'up' | 'down'; responseTime?: number } } = {};

    // Check Redis (se implementato in futuro)
    services.redis = await this.checkRedis();
    
    // Check Email Service (se implementato in futuro)
    services.email = await this.checkEmailService();
    
    // Check File Storage (se implementato in futuro)
    services.storage = await this.checkFileStorage();

    return services;
  }

  private async checkRedis(): Promise<{ status: 'up' | 'down'; responseTime?: number }> {
    // Placeholder per Redis check
    return { status: 'up', responseTime: 1 };
  }

  private async checkEmailService(): Promise<{ status: 'up' | 'down'; responseTime?: number }> {
    // Placeholder per Email service check
    return { status: 'up', responseTime: 1 };
  }

  private async checkFileStorage(): Promise<{ status: 'up' | 'down'; responseTime?: number }> {
    // Placeholder per File storage check
    return { status: 'up', responseTime: 1 };
  }
}

