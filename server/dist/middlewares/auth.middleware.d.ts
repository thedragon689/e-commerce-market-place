import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: string;
        email_verified: boolean;
    };
}
export declare class AuthMiddleware {
    private authService;
    constructor(authService: AuthService);
    generateToken(user: any): string;
    verifyToken(token: string): any;
    extractToken(req: Request): string | null;
    authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
    requireAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
    requireVerifiedEmail: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
    optionalAuth: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    rateLimit: (maxAttempts?: number, windowMs?: number) => (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
    validateInput: (schema: any) => (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
    sanitizeInput: (req: Request, res: Response, next: NextFunction) => void;
    cors: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
    securityHeaders: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=auth.middleware.d.ts.map