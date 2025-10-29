import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthMiddleware, AuthenticatedRequest } from '../middlewares/auth.middleware';
import databaseService from '../services/database.service';
import * as Joi from 'joi';

export class AuthController {
  private authService: AuthService;
  private authMiddleware: AuthMiddleware;

  constructor(authMiddleware: AuthMiddleware) {
    this.authService = new AuthService(databaseService);
    this.authMiddleware = authMiddleware;
  }

  // Validation schemas
  private registerSchema = Joi.object({
    email: Joi.string().email().required().max(255),
    password: Joi.string().min(8).max(128).required(),
    first_name: Joi.string().max(100).optional(),
    last_name: Joi.string().max(100).optional(),
    phone: Joi.string().max(20).optional()
  });

  private loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  private passwordResetSchema = Joi.object({
    email: Joi.string().email().required()
  });

  private passwordResetConfirmSchema = Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(8).max(128).required()
  });

  private changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).max(128).required()
  });

  private profileUpdateSchema = Joi.object({
    first_name: Joi.string().max(100).optional(),
    last_name: Joi.string().max(100).optional(),
    phone: Joi.string().max(20).optional(),
    address: Joi.object().optional()
  });

  /**
   * Register new user
   */
  register = async (req: Request, res: Response) => {
    try {
      const { error, value } = this.registerSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      const { user, verificationToken } = await this.authService.registerUser(value);

      // Generate JWT token
      const token = this.authMiddleware.generateToken(user);

      // In a real app, you would send verification email here
      console.log(`Email verification token for ${user.email}: ${verificationToken}`);

      res.status(201).json({
        success: true,
        message: 'User registered successfully. Please check your email for verification.',
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role,
            email_verified: user.email_verified
          },
          token,
          verificationToken // Only for development
        }
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Login user
   */
  login = async (req: Request, res: Response) => {
    try {
      const { error, value } = this.loginSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.get('User-Agent');

      const { user, token } = await this.authService.login(
        value.email,
        value.password,
        ipAddress,
        userAgent
      );

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role,
            email_verified: user.email_verified
          },
          token
        }
      });
    } catch (error: any) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Logout user (client-side token removal)
   */
  logout = async (req: AuthenticatedRequest, res: Response) => {
    // In a real app, you might want to blacklist the token
    res.json({
      success: true,
      message: 'Logout successful'
    });
  };

  /**
   * Get current user profile
   */
  getProfile = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await this.authService.getUserById(req.user!.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            phone: user.phone,
            role: user.role,
            email_verified: user.email_verified,
            address: user.address,
            created_at: user.created_at,
            last_login: user.last_login
          }
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };

  /**
   * Update user profile
   */
  updateProfile = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { error, value } = this.profileUpdateSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      const user = await this.authService.updateUserProfile(req.user!.id, value);

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            phone: user.phone,
            role: user.role,
            email_verified: user.email_verified,
            address: user.address
          }
        }
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Change password
   */
  changePassword = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { error, value } = this.changePasswordSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      await this.authService.changePassword(
        req.user!.id,
        value.currentPassword,
        value.newPassword
      );

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Request password reset
   */
  requestPasswordReset = async (req: Request, res: Response) => {
    try {
      const { error, value } = this.passwordResetSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      const { token, expiresAt } = await this.authService.requestPasswordReset(value.email);

      // In a real app, you would send reset email here
      console.log(`Password reset token for ${value.email}: ${token}`);

      res.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been sent.',
        data: {
          token, // Only for development
          expiresAt
        }
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Reset password with token
   */
  resetPassword = async (req: Request, res: Response) => {
    try {
      const { error, value } = this.passwordResetConfirmSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      await this.authService.resetPassword(value.token, value.password);

      res.json({
        success: true,
        message: 'Password reset successfully'
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Verify email with token
   */
  verifyEmail = async (req: Request, res: Response) => {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Verification token required'
        });
      }

      await this.authService.verifyEmail(token);

      res.json({
        success: true,
        message: 'Email verified successfully'
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  /**
   * Resend email verification
   */
  resendVerification = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await this.authService.getUserById(req.user!.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (user.email_verified) {
        return res.status(400).json({
          success: false,
          message: 'Email already verified'
        });
      }

      // Generate new verification token
      const verificationToken = this.authService.generateToken();
      const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await this.authService.updateUserProfile(req.user!.id, {
        email_verification_token: verificationToken,
        email_verification_expires: verificationExpires
      });

      // In a real app, you would send verification email here
      console.log(`Email verification token for ${user.email}: ${verificationToken}`);

      res.json({
        success: true,
        message: 'Verification email sent',
        data: {
          verificationToken // Only for development
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };
}
