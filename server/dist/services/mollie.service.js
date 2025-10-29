"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MollieService = void 0;
class MollieService {
    constructor(pool) {
        this.pool = pool;
        this.apiKey = process.env.MOLLIE_API_KEY || '';
        this.baseUrl = process.env.MOLLIE_MODE === 'live'
            ? 'https://api.mollie.com'
            : 'https://api.mollie.com/v2';
    }
    static getInstance(pool) {
        if (!MollieService.instance && pool) {
            MollieService.instance = new MollieService(pool);
        }
        return MollieService.instance;
    }
    async createPayment(amount, currency, description, redirectUrl, metadata = {}) {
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
                    splits: [{
                            type: 'commission',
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
        }
        catch (error) {
            console.error('Error creating Mollie payment:', error);
            throw error;
        }
    }
    async getPayment(paymentId) {
        try {
            const response = await fetch(`${this.baseUrl}/payments/${paymentId}`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });
            const data = await response.json();
            return data;
        }
        catch (error) {
            console.error('Error getting Mollie payment:', error);
            throw error;
        }
    }
    async createRefund(paymentId, amount, description) {
        try {
            const refundData = {};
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
        }
        catch (error) {
            console.error('Error creating Mollie refund:', error);
            throw error;
        }
    }
    getSupportedMethods(country = 'IT') {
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
        const countrySpecific = {
            'IT': ['creditcard', 'bancomat', 'sofort'],
            'NL': ['ideal', 'bancontact', 'inghomepay'],
            'DE': ['giropay', 'sofort', 'eps'],
            'BE': ['bancontact', 'belfius', 'kbc']
        };
        return countrySpecific[country.toUpperCase()] || commonMethods;
    }
    isConfigured() {
        return !!this.apiKey;
    }
}
exports.MollieService = MollieService;
//# sourceMappingURL=mollie.service.js.map