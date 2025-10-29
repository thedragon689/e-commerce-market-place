import { Pool } from 'pg';

export interface MolliePayment {
  id: string;
  status: 'open' | 'paid' | 'expired' | 'failed' | 'cancelled' | 'pending';
  amount: { value: string; currency: string };
  description: string;
  redirectUrl: string;
  _links: {
    checkout: { href: string };
    dashboard: { href: string };
  };
}

export class MollieService {
  private pool: Pool;
  private apiKey: string;
  private baseUrl: string;
  private static instance: MollieService;

  private constructor(pool: Pool) {
    this.pool = pool;
    this.apiKey = process.env.MOLLIE_API_KEY || '';
    this.baseUrl = process.env.MOLLIE_MODE === 'live'
      ? 'https://api.mollie.com'
      : 'https://api.mollie.com/v2';
  }

  public static getInstance(pool?: Pool): MollieService {
    if (!MollieService.instance && pool) {
      MollieService.instance = new MollieService(pool);
    }
    return MollieService.instance;
  }

  /**
   * Crea un pagamento Mollie con split commissione
   */
  public async createPayment(
    amount: number,
    currency: string,
    description: string,
    redirectUrl: string,
    metadata: Record<string, any> = {}
  ): Promise<MolliePayment> {
    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          amount: {
            value: amount.toFixed(2),
            currency: currency
          },
          description,
          redirectUrl,
          metadata,
          // Split payment per marketplace
          splits: [{
            type: 'commission', // Artigianale custom implementation
            ...metadata
          }]
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.detail || 'Mollie API error');
      }

      return {
        id: data.id,
        status: data.status,
        amount: data.amount,
        description: data.description,
        redirectUrl: data._links.checkout.href,
        _links: data._links
      };
    } catch (error) {
      console.error('Error creating Mollie payment:', error);
      throw error;
    }
  }

  /**
   * Ottieni stato pagamento
   */
  public async getPayment(paymentId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error getting Mollie payment:', error);
      throw error;
    }
  }

  /**
   * Crea rimborso
   */
  public async createRefund(
    paymentId: string,
    amount?: number,
    description?: string
  ): Promise<any> {
    try {
      const refundData: any = {};
      if (amount) {
        refundData.amount = { value: amount.toFixed(2), currency: 'EUR' };
      }
      if (description) {
        refundData.description = description;
      }

      const response = await fetch(`${this.baseUrl}/payments/${paymentId}/refunds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(refundData)
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating Mollie refund:', error);
      throw error;
    }
  }

  /**
   * Metodi di pagamento supportati (specifici paese)
   */
  public getSupportedMethods(country: string = 'IT'): string[] {
    const commonMethods = [
      'creditcard',
      'bancontact',
      'sofort',
      'ideal',
      'giropay',
      'eps',
      'belfius',
      'kbc',
      'inghomepay'
    ];

    const countrySpecific: Record<string, string[]> = {
      'IT': ['creditcard', 'bancomat', 'sofort'],
      'NL': ['ideal', 'bancontact', 'inghomepay'],
      'DE': ['giropay', 'sofort', 'eps'],
      'BE': ['bancontact', 'belfius', 'kbc']
    };

    return countrySpecific[country.toUpperCase()] || commonMethods;
  }

  /**
   * Verifica se Mollie è configurato
   */
  public isConfigured(): boolean {
    return !!this.apiKey;
  }
}

