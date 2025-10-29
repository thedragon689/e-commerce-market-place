-- Schema per Sistema Resi e Rimborsi ArtistHub
-- Gestisce richieste reso, approvazioni e rimborsi

-- Tabella Richieste Reso
CREATE TABLE IF NOT EXISTS return_requests (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL,
    order_item_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    seller_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(10) NOT NULL,
    
    -- Motivo reso
    reason VARCHAR(50) NOT NULL CHECK (reason IN ('defective', 'not_as_described', 'wrong_item', 'changed_mind', 'other')),
    reason_details TEXT,
    
    -- Dettagli
    quantity INTEGER NOT NULL DEFAULT 1,
    original_price DECIMAL(10,2) NOT NULL,
    refund_amount DECIMAL(10,2) NOT NULL,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'processing', 'completed', 'cancelled')),
    
    -- Shipping
    return_shipping_label TEXT,
    tracking_number VARCHAR(100),
    
    -- Note
    seller_notes TEXT,
    admin_notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP,
    completed_at TIMESTAMP,
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabella Tracking Resi
CREATE TABLE IF NOT EXISTS return_tracking (
    id VARCHAR(36) PRIMARY KEY,
    return_request_id VARCHAR(36) NOT NULL,
    status VARCHAR(20) NOT NULL,
    status_message TEXT,
    performed_by VARCHAR(36),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (return_request_id) REFERENCES return_requests(id) ON DELETE CASCADE
);

-- Tabella Notifiche Utente
CREATE TABLE IF NOT EXISTS user_notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    related_order_id VARCHAR(36),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_return_requests_order ON return_requests(order_id);
CREATE INDEX IF NOT EXISTS idx_return_requests_user ON return_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_return_requests_seller ON return_requests(seller_id);
CREATE INDEX IF NOT EXISTS idx_return_requests_status ON return_requests(status);
CREATE INDEX IF NOT EXISTS idx_return_requests_created ON return_requests(created_at);
CREATE INDEX IF NOT EXISTS idx_return_tracking_return ON return_tracking(return_request_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_read ON user_notifications(is_read);

-- Vista per statistiche resi
CREATE OR REPLACE VIEW return_statistics AS
SELECT 
    seller_id,
    COUNT(*) as total_returns,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_returns,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_returns,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_returns,
    AVG(refund_amount) as avg_refund_amount
FROM return_requests
GROUP BY seller_id;

