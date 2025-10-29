"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayPalCommerceService = void 0;
class PayPalCommerceService {
    constructor(pool) {
        this.pool = pool;
        this.clientId = process.env.PAYPAL_CLIENT_ID || '';
        this.clientSecret = process.env.PAYPAL_CLIENT_SECRET || '';
        this.baseUrl = process.env.PAYPAL_MODE === 'live'
            ? 'https://api.paypal.com'
            : 'https://api.sandbox.paypal.com';
    }
    static getInstance(pool) {
        if (!PayPalCommerceService.instance && pool) {
            PayPalCommerceService.instance = new PayPalCommerceService(pool);
        }
        return PayPalCommerceService.instance;
    }
    async getAccessToken() {
        try {
            const response = await fetch(`${this.baseUrl}/v1/oauth2/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`
                },
                body: 'grant_type=client_credentials'
            });
            const data = await response.json();
            return data.access_token;
        }
        catch (error) {
            console.error('Error getting PayPal access token:', error);
            throw error;
        }
    }
    async createPartnerAccount(email, country = 'IT') {
        const accessToken = await this.getAccessToken();
        const response = await fetch(`${this.baseUrl}/v2/customer/partner-referrals`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`,
                'PayPal-Partner-Attribution-Id': 'ARTISTHUB_PLATFORM'
            },
            body: JSON.stringify({
                tracking_id: `artist_${Date.now()}`,
                operations: [
                    {
                        operation: 'API_INTEGRATION',
                        api_integration_preference: {
                            rest_api_integration: {
                                integration_method: 'PAYPAL',
                                integration_type: 'THIRD_PARTY',
                                third_party_details: {
                                    features: ['PAYMENT', 'REFUND']
                                }
                            }
                        }
                    }
                ],
                products: ['EXPRESS_CHECKOUT'],
                legal_consents: [
                    {
                        type: 'SHARE_DATA_CONSENT',
                        granted: true
                    }
                ]
            })
        });
        const data = await response.json();
        return {
            id: data.partner_referral_id,
            email,
            status: 'pending',
            capabilities: [],
            links: data.links || []
        };
    }
    async createOrderWithSplit(amount, currency, platformFee, applicationContext) {
        const accessToken = await this.getAccessToken();
        const response = await fetch(`${this.baseUrl}/v2/checkout/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`,
                'PayPal-Request-Id': `order_${Date.now()}`,
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                intent: 'CAPTURE',
                purchase_units: [
                    {
                        amount: {
                            currency_code: currency,
                            value: (amount / 100).toFixed(2),
                            breakdown: {
                                item_total: {
                                    currency_code: currency,
                                    value: ((amount - platformFee) / 100).toFixed(2)
                                },
                                platform_fee: {
                                    currency_code: currency,
                                    value: (platformFee / 100).toFixed(2)
                                }
                            }
                        }
                    }
                ],
                application_context: applicationContext,
                payment_source: {
                    paypal: {
                        experience_context: {
                            payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED',
                            brand_name: 'ArtistHub',
                            locale: 'it-IT'
                        }
                    }
                }
            })
        });
        const data = await response.json();
        const approveLink = data.links.find((link) => link.rel === 'approve');
        return {
            id: data.id,
            approval_url: approveLink.href
        };
    }
    async captureOrder(orderId) {
        const accessToken = await this.getAccessToken();
        const response = await fetch(`${this.baseUrl}/v2/checkout/orders/${orderId}/capture`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            }
        });
        const data = await response.json();
        return data;
    }
    async refundTransaction(captureId, amount, reason) {
        const accessToken = await this.getAccessToken();
        const refundData = {};
        if (amount) {
            refundData.amount = {
                value: (amount / 100).toFixed(2),
                currency_code: 'EUR'
            };
        }
        if (reason) {
            refundData.note_to_payer = reason;
        }
        const response = await fetch(`${this.baseUrl}/v2/payments/captures/${captureId}/refund`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify(refundData)
        });
        const data = await response.json();
        return data;
    }
    isConfigured() {
        return !!(this.clientId && this.clientSecret);
    }
}
exports.PayPalCommerceService = PayPalCommerceService;
//# sourceMappingURL=paypal-commerce.service.js.map