import { Request, Response } from 'express';
import { AuthMiddleware, AuthenticatedRequest } from '../middlewares/auth.middleware';
export declare class AuthController {
    private authService;
    private authMiddleware;
    constructor(authMiddleware: AuthMiddleware);
    private registerSchema;
    private loginSchema;
    private passwordResetSchema;
    private passwordResetConfirmSchema;
    private changePasswordSchema;
    private profileUpdateSchema;
    register: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    login: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    logout: (req: AuthenticatedRequest, res: Response) => Promise<void>;
    getProfile: (req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    updateProfile: (req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    changePassword: (req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    requestPasswordReset: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    resetPassword: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    verifyEmail: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
    resendVerification: (req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=auth.controller.d.ts.map