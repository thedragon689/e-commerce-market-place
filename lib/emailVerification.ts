// Email Verification System
export interface VerificationToken {
  token: string;
  expiresAt: Date;
  userId: string;
  email: string;
}

export class EmailVerificationService {
  // Generate verification token
  static generateToken(): string {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
  }

  // Create verification record
  static async createVerification(userId: string, email: string): Promise<VerificationToken> {
    const token = this.generateToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Expires in 24 hours

    // In production, save to database
    const verification: VerificationToken = {
      token,
      expiresAt,
      userId,
      email
    };

    // Save to localStorage for now (in production: save to DB)
    const verifications = this.getVerifications();
    verifications[token] = verification;
    localStorage.setItem('email_verifications', JSON.stringify(verifications));

    return verification;
  }

  // Send verification email
  static async sendVerificationEmail(email: string, token: string): Promise<void> {
    // In production, use email service (SendGrid, Nodemailer, etc.)
    const verificationLink = `${window.location.origin}/verify-email?token=${token}`;
    
    console.log('📧 Send verification email to:', email);
    console.log('🔗 Link:', verificationLink);
    
    // Email template would be sent here
    // Example: await emailService.send({
    //   to: email,
    //   subject: 'Verify your ArtistHub account',
    //   template: 'email-verification',
    //   data: { verificationLink }
    // });
  }

  // Verify token
  static async verifyToken(token: string): Promise<{ valid: boolean; userId?: string }> {
    const verifications = this.getVerifications();
    const verification = verifications[token];

    if (!verification) {
      return { valid: false };
    }

    // Check if expired
    if (new Date() > new Date(verification.expiresAt)) {
      delete verifications[token];
      localStorage.setItem('email_verifications', JSON.stringify(verifications));
      return { valid: false };
    }

    return { valid: true, userId: verification.userId };
  }

  // Resend verification
  static async resendVerification(email: string): Promise<void> {
    // Find pending verification for this email
    const verifications = this.getVerifications();
    const pending = Object.values(verifications).find(
      v => v.email === email && new Date(v.expiresAt) > new Date()
    );

    if (pending) {
      await this.sendVerificationEmail(email, pending.token);
    }
  }

  // Check if email is verified
  static isEmailVerified(email: string): boolean {
    // In production, check database
    const verifiedEmails = this.getVerifiedEmails();
    return verifiedEmails.includes(email);
  }

  // Mark email as verified
  static async markAsVerified(email: string): Promise<void> {
    const verifiedEmails = this.getVerifiedEmails();
    if (!verifiedEmails.includes(email)) {
      verifiedEmails.push(email);
      localStorage.setItem('verified_emails', JSON.stringify(verifiedEmails));
    }
  }

  // Helper methods
  private static getVerifications(): Record<string, VerificationToken> {
    try {
      const stored = localStorage.getItem('email_verifications');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  private static getVerifiedEmails(): string[] {
    try {
      const stored = localStorage.getItem('verified_emails');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }
}

// Email check for Have I Been Pwned (breached passwords)
export async function checkPasswordBreach(password: string): Promise<number> {
  // Use Have I Been Pwned API
  const crypto = require('crypto');
  const hash = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
  const prefix = hash.substring(0, 5);
  const suffix = hash.substring(5);

  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    const text = await response.text();
    
    const lines = text.split('\n');
    const found = lines.find(line => line.startsWith(suffix));
    
    if (found) {
      const count = parseInt(found.split(':')[1], 10);
      return count;
    }
    
    return 0;
  } catch {
    return 0;
  }
}

