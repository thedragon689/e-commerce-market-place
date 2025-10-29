"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("../services/auth.service");
const database_service_1 = __importDefault(require("../services/database.service"));
const Joi = __importStar(require("joi"));
class AuthController {
    constructor(authMiddleware) {
        this.registerSchema = Joi.object({
            email: Joi.string().email().required().max(255),
            password: Joi.string().min(8).max(128).required(),
            first_name: Joi.string().max(100).optional(),
            last_name: Joi.string().max(100).optional(),
            phone: Joi.string().max(20).optional()
        });
        this.loginSchema = Joi.object({
            email: Joi.string().email().required(),
            password: Joi.string().required()
        });
        this.passwordResetSchema = Joi.object({
            email: Joi.string().email().required()
        });
        this.passwordResetConfirmSchema = Joi.object({
            token: Joi.string().required(),
            password: Joi.string().min(8).max(128).required()
        });
        this.changePasswordSchema = Joi.object({
            currentPassword: Joi.string().required(),
            newPassword: Joi.string().min(8).max(128).required()
        });
        this.profileUpdateSchema = Joi.object({
            first_name: Joi.string().max(100).optional(),
            last_name: Joi.string().max(100).optional(),
            phone: Joi.string().max(20).optional(),
            address: Joi.object().optional()
        });
        this.register = async (req, res) => {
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
                const token = this.authMiddleware.generateToken(user);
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
                        verificationToken
                    }
                });
            }
            catch (error) {
                res.status(400).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.login = async (req, res) => {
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
                const { user, token } = await this.authService.login(value.email, value.password, ipAddress, userAgent);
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
            }
            catch (error) {
                res.status(401).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.logout = async (req, res) => {
            res.json({
                success: true,
                message: 'Logout successful'
            });
        };
        this.getProfile = async (req, res) => {
            try {
                const user = await this.authService.getUserById(req.user.id);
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
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: 'Internal server error'
                });
            }
        };
        this.updateProfile = async (req, res) => {
            try {
                const { error, value } = this.profileUpdateSchema.validate(req.body);
                if (error) {
                    return res.status(400).json({
                        success: false,
                        message: 'Validation error',
                        errors: error.details.map(detail => detail.message)
                    });
                }
                const user = await this.authService.updateUserProfile(req.user.id, value);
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
            }
            catch (error) {
                res.status(400).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.changePassword = async (req, res) => {
            try {
                const { error, value } = this.changePasswordSchema.validate(req.body);
                if (error) {
                    return res.status(400).json({
                        success: false,
                        message: 'Validation error',
                        errors: error.details.map(detail => detail.message)
                    });
                }
                await this.authService.changePassword(req.user.id, value.currentPassword, value.newPassword);
                res.json({
                    success: true,
                    message: 'Password changed successfully'
                });
            }
            catch (error) {
                res.status(400).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.requestPasswordReset = async (req, res) => {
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
                console.log(`Password reset token for ${value.email}: ${token}`);
                res.json({
                    success: true,
                    message: 'If an account with this email exists, a password reset link has been sent.',
                    data: {
                        token,
                        expiresAt
                    }
                });
            }
            catch (error) {
                res.status(400).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.resetPassword = async (req, res) => {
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
            }
            catch (error) {
                res.status(400).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.verifyEmail = async (req, res) => {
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
            }
            catch (error) {
                res.status(400).json({
                    success: false,
                    message: error.message
                });
            }
        };
        this.resendVerification = async (req, res) => {
            try {
                const user = await this.authService.getUserById(req.user.id);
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
                const verificationToken = this.authService.generateToken();
                const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
                await this.authService.updateUserProfile(req.user.id, {
                    email_verification_token: verificationToken,
                    email_verification_expires: verificationExpires
                });
                console.log(`Email verification token for ${user.email}: ${verificationToken}`);
                res.json({
                    success: true,
                    message: 'Verification email sent',
                    data: {
                        verificationToken
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: 'Internal server error'
                });
            }
        };
        this.authService = new auth_service_1.AuthService(database_service_1.default);
        this.authMiddleware = authMiddleware;
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=auth.controller.js.map