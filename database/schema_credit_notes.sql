-- Schema per Note di Credito Automatiche
-- Gestisce note di credito per resi e rimborsi

-- Tabella Note di Credito
CREATE TABLE IF NOT EXISTS credit_notes (
    id VARCHAR(36) PRIMARY KEY,
    return_request_id VARCHAR(36),
    order_id VARCHAR(36) NOT NULL,
    credit_note_number VARCHAR(50) UNIQUE NOT NULL,
    
    -- Dettagli finanziari
    amount DECIMAL(10,2) NOT NULL,
    tax_rate DECIMAL(5,4) DEFAULT 0.22, -- IVA Italia 22%
    tax_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    
    -- Info
    reason TEXT,
    description TEXT,
    
    -- Status
    status VARCHAR(20) DEFAULT 'issued' CHECK (status IN ('issued', 'sent', 'cancelled')),
    
    -- PDF (salvato in storage)
    pdf_path VARCHAR(255),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP,
    cancelled_at TIMESTAMP
);

-- Tabella Template Note di Credito
CREATE TABLE IF NOT EXISTS credit_note_templates (
    id VARCHAR(36) PRIMARY KEY,
    template_name VARCHAR(100) NOT NULL,
    template_content TEXT NOT NULL,
    variables JSON,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indici
CREATE INDEX IF NOT EXISTS idx_credit_notes_return ON credit_notes(return_request_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_order ON credit_notes(order_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_number ON credit_notes(credit_note_number);
CREATE INDEX IF NOT EXISTS idx_credit_notes_status ON credit_notes(status);
CREATE INDEX IF NOT EXISTS idx_credit_notes_created ON credit_notes(created_at);

-- Vista per riepilogo note di credito
CREATE OR REPLACE VIEW credit_notes_summary AS
SELECT 
    DATE_TRUNC('month', created_at) as month,
    COUNT(*) as total_notes,
    SUM(amount) as total_amount,
    SUM(tax_amount) as total_tax,
    SUM(total_amount) as total_with_tax
FROM credit_notes
WHERE status = 'issued'
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC;

