-- Schema per Sistema Commissioni ArtistHub
-- Gestisce commissioni, payout e guadagni venditori

-- Tabella Commissioni Ordine
CREATE TABLE IF NOT EXISTS order_commissions (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL,
    seller_id VARCHAR(36) NOT NULL,
    seller_type VARCHAR(20) NOT NULL CHECK (seller_type IN ('company', 'casual_seller')),
    tier_id VARCHAR(50) NOT NULL,
    category_id VARCHAR(50) NOT NULL,
    product_id VARCHAR(10) NOT NULL,
    
    -- Dettagli commissione
    product_price DECIMAL(10,2) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    commission_percent DECIMAL(5,2) NOT NULL,
    commission_amount DECIMAL(10,2) NOT NULL,
    platform_fee DECIMAL(10,2) NOT NULL,
    net_amount DECIMAL(10,2) NOT NULL,
    
    -- Configurazione applicata
    applied_tier JSON, -- Tier configuration at time of sale
    applied_category JSON, -- Category commission at time of sale
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'refunded')),
    
    -- Timestamps
    payment_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Tabella Payout Venditori
CREATE TABLE IF NOT EXISTS seller_payouts (
    id VARCHAR(36) PRIMARY KEY,
    seller_id VARCHAR(36) NOT NULL,
    seller_type VARCHAR(20) NOT NULL CHECK (seller_type IN ('company', 'casual_seller')),
    
    -- Dettagli payout
    total_earnings DECIMAL(10,2) NOT NULL,
    commission_deducted DECIMAL(10,2) NOT NULL,
    net_payout DECIMAL(10,2) NOT NULL,
    
    -- Metodo di pagamento
    payout_method VARCHAR(50) CHECK (payout_method IN ('stripe', 'bank_transfer', 'paypal')),
    payout_status VARCHAR(20) DEFAULT 'pending' CHECK (payout_status IN ('pending', 'processing', 'completed', 'failed')),
    
    -- Dettagli pagamento
    payment_reference VARCHAR(255),
    payment_date TIMESTAMP,
    failure_reason TEXT,
    
    -- Periodo
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- Tabella Tracking Commissioni
CREATE TABLE IF NOT EXISTS commission_tracking (
    id VARCHAR(36) PRIMARY KEY,
    commission_id VARCHAR(36) NOT NULL,
    status VARCHAR(20) NOT NULL,
    status_message TEXT,
    performed_by VARCHAR(36),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (commission_id) REFERENCES order_commissions(id) ON DELETE CASCADE
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_order_commissions_order ON order_commissions(order_id);
CREATE INDEX IF NOT EXISTS idx_order_commissions_seller ON order_commissions(seller_id);
CREATE INDEX IF NOT EXISTS idx_order_commissions_status ON order_commissions(status);
CREATE INDEX IF NOT EXISTS idx_order_commissions_created ON order_commissions(created_at);
CREATE INDEX IF NOT EXISTS idx_seller_payouts_seller ON seller_payouts(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_payouts_status ON seller_payouts(payout_status);
CREATE INDEX IF NOT EXISTS idx_commission_tracking_commission ON commission_tracking(commission_id);

-- Vista per riepilogo guadagni venditore
CREATE OR REPLACE VIEW seller_earnings_summary AS
SELECT 
    seller_id,
    seller_type,
    COUNT(*) as total_orders,
    SUM(product_price * quantity) as total_sales,
    SUM(commission_amount) as total_commissions,
    SUM(net_amount) as total_earnings,
    SUM(CASE WHEN status = 'paid' THEN net_amount ELSE 0 END) as paid_earnings,
    SUM(CASE WHEN status = 'approved' THEN net_amount ELSE 0 END) as pending_earnings,
    SUM(CASE WHEN status = 'refunded' THEN net_amount ELSE 0 END) as refunded_earnings
FROM order_commissions
GROUP BY seller_id, seller_type;

