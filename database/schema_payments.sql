-- Tabella Transazioni Pagamento
CREATE TABLE IF NOT EXISTS payment_transactions (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) REFERENCES orders(id) ON DELETE SET NULL,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    seller_id VARCHAR(36),
    seller_type VARCHAR(20) CHECK (seller_type IN ('company', 'casual_seller')),
    
    -- Dettagli pagamento
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('card', 'bank_transfer', 'cash_on_delivery', 'paypal', 'stripe')),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled')),
    
    -- Dati transazione
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'EUR',
    transaction_reference VARCHAR(255) UNIQUE,
    
    -- Dati specifici per metodi
    payment_details JSON, -- Per salvare dati specifici (es. IBAN, CVV hash, etc.)
    
    -- Per bonifico
    iban VARCHAR(34),
    bank_name VARCHAR(255),
    account_holder VARCHAR(255),
    bank_reference VARCHAR(255), -- Numero riferimento bonifico
    bank_confirmation_date TIMESTAMP, -- Data conferma bonifico
    
    -- Per contanti
    cash_on_delivery_fee DECIMAL(10,2) DEFAULT 2.00,
    
    -- Tracking
    stripe_payment_intent_id VARCHAR(255),
    payment_provider_response JSON,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    confirmed_at TIMESTAMP
);

-- Tabella Notifiche Venditore
CREATE TABLE IF NOT EXISTS seller_notifications (
    id VARCHAR(36) PRIMARY KEY,
    seller_id VARCHAR(36) NOT NULL,
    seller_type VARCHAR(20) CHECK (seller_type IN ('company', 'casual_seller')),
    
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('new_order', 'payment_received', 'order_status_changed', 'product_approved', 'product_rejected', 'review_received')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Link alla risorsa correlata
    related_order_id VARCHAR(36) REFERENCES orders(id) ON DELETE CASCADE,
    related_product_id VARCHAR(36) REFERENCES products(id) ON DELETE CASCADE,
    
    -- Stato
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    
    priority INTEGER DEFAULT 0, -- 0=normal, 1=high, 2=urgent
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella Tracking Pagamenti
CREATE TABLE IF NOT EXISTS payment_tracking (
    id VARCHAR(36) PRIMARY KEY,
    transaction_id VARCHAR(36) REFERENCES payment_transactions(id) ON DELETE CASCADE,
    
    status VARCHAR(50) NOT NULL,
    status_message TEXT,
    previous_status VARCHAR(50),
    
    performed_by VARCHAR(50), -- 'system', 'user', 'admin', 'webhook'
    metadata JSON,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_payment_transactions_order ON payment_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_user ON payment_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_seller ON payment_transactions(seller_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_status ON payment_transactions(payment_status);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_method ON payment_transactions(payment_method);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_reference ON payment_transactions(transaction_reference);

CREATE INDEX IF NOT EXISTS idx_seller_notifications_seller ON seller_notifications(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_notifications_type ON seller_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_seller_notifications_read ON seller_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_seller_notifications_order ON seller_notifications(related_order_id);

CREATE INDEX IF NOT EXISTS idx_payment_tracking_transaction ON payment_tracking(transaction_id);
CREATE INDEX IF NOT EXISTS idx_payment_tracking_status ON payment_tracking(status);

