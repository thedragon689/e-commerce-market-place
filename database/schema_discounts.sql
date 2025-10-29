-- Schema per Sistema Sconti e Promozioni
-- Supporta sconti per periodo e Black Friday

-- Tabella Sconti Prodotti
CREATE TABLE IF NOT EXISTS product_discounts (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    discount_type VARCHAR(50) NOT NULL CHECK (discount_type IN ('percentage', 'fixed', 'black_friday', 'seasonal')),
    discount_value DECIMAL(10,2) NOT NULL,
    is_black_friday BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Periodo validità
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    
    -- Condizioni aggiuntive
    minimum_purchase_amount DECIMAL(10,2),
    maximum_discount_amount DECIMAL(10,2),
    usage_limit INTEGER, -- Numero massimo utilizzi
    usage_count INTEGER DEFAULT 0,
    
    -- Campagna
    campaign_name VARCHAR(255),
    campaign_description TEXT,
    promotion_code VARCHAR(50) UNIQUE,
    
    -- Dettagli Black Friday
    bf_year INTEGER, -- Anno Black Friday
    bf_deal_type VARCHAR(50), -- 'early_bird', 'flash_deal', 'all_day'
    
    -- Metadati
    created_by VARCHAR(36), -- ID venditore
    seller_type VARCHAR(20) CHECK (seller_type IN ('company', 'casual_seller')),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_dates CHECK (end_date > start_date),
    CONSTRAINT chk_discount_value CHECK (discount_value > 0)
);

-- Tabella Storico Applicazione Sconti
CREATE TABLE IF NOT EXISTS discount_applications (
    id VARCHAR(36) PRIMARY KEY,
    discount_id VARCHAR(36) REFERENCES product_discounts(id) ON DELETE CASCADE,
    order_id VARCHAR(36),
    user_id VARCHAR(36),
    product_id VARCHAR(36),
    
    -- Calcolo sconto
    original_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) NOT NULL,
    final_price DECIMAL(10,2) NOT NULL,
    
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella Sconti Globali (es. Black Friday globale)
CREATE TABLE IF NOT EXISTS global_discounts (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    discount_type VARCHAR(50) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    
    -- Categorie applicabili (NULL = tutte)
    applicable_categories VARCHAR(255)[],
    applicable_sellers VARCHAR(255)[], -- IDs venditori
    
    -- Periodo validità
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    
    -- Condizioni
    minimum_order_amount DECIMAL(10,2),
    usage_limit_per_user INTEGER,
    
    is_active BOOLEAN DEFAULT TRUE,
    created_by VARCHAR(36), -- Admin ID
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_product_discounts_product ON product_discounts(product_id);
CREATE INDEX IF NOT EXISTS idx_product_discounts_active ON product_discounts(is_active);
CREATE INDEX IF NOT EXISTS idx_product_discounts_dates ON product_discounts(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_product_discounts_black_friday ON product_discounts(is_black_friday);
CREATE INDEX IF NOT EXISTS idx_product_discounts_seller ON product_discounts(created_by, seller_type);

CREATE INDEX IF NOT EXISTS idx_discount_applications_discount ON discount_applications(discount_id);
CREATE INDEX IF NOT EXISTS idx_discount_applications_order ON discount_applications(order_id);
CREATE INDEX IF NOT EXISTS idx_discount_applications_user ON discount_applications(user_id);

CREATE INDEX IF NOT EXISTS idx_global_discounts_active ON global_discounts(is_active);
CREATE INDEX IF NOT EXISTS idx_global_discounts_dates ON global_discounts(start_date, end_date);

