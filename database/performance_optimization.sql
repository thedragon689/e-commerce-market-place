-- Database Performance Optimization Script
-- Ottimizzazioni per migliorare le performance del database Artistic E-commerce

-- ==============================================
-- INDICI PER PERFORMANCE OTTIMIZZATE
-- ==============================================

-- Indici per tabella products (query più frequenti)
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_artist ON products(artist_id);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock_quantity) WHERE stock_quantity > 0;
CREATE INDEX IF NOT EXISTS idx_products_created ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_updated ON products(updated_at DESC);

-- Indice composito per ricerca prodotti
CREATE INDEX IF NOT EXISTS idx_products_search ON products(category_id, is_active, price) 
WHERE is_active = true;

-- Indice per ricerca full-text su prodotti
CREATE INDEX IF NOT EXISTS idx_products_fulltext ON products 
USING gin(to_tsvector('italian', name || ' ' || COALESCE(short_description, '') || ' ' || COALESCE(long_description, '')));

-- Indici per tabella categories
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(sort_order, name);

-- Indici per tabella artists
CREATE INDEX IF NOT EXISTS idx_artists_active ON artists(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_artists_type ON artists(type);
CREATE INDEX IF NOT EXISTS idx_artists_location ON artists(location);

-- Indici per tabella users (se esiste)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at DESC);

-- Indici per tabella orders (se esiste)
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_total ON orders(total_amount);

-- Indici per tabella order_items (se esiste)
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

-- ==============================================
-- VISTE MATERIALIZZATE PER PERFORMANCE
-- ==============================================

-- Vista per prodotti popolari (con statistiche)
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_popular_products AS
SELECT 
    p.id,
    p.name,
    p.price,
    p.image_urls,
    p.category_id,
    p.artist_id,
    c.name as category_name,
    a.name as artist_name,
    a.location as artist_location,
    COUNT(oi.id) as order_count,
    SUM(oi.quantity) as total_sold,
    AVG(r.rating) as avg_rating,
    COUNT(r.id) as review_count
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN artists a ON p.artist_id = a.id
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN reviews r ON p.id = r.product_id
WHERE p.is_active = true
GROUP BY p.id, p.name, p.price, p.image_urls, p.category_id, p.artist_id, c.name, a.name, a.location;

-- Indice per la vista materializzata
CREATE INDEX IF NOT EXISTS idx_mv_popular_products_order_count ON mv_popular_products(order_count DESC);
CREATE INDEX IF NOT EXISTS idx_mv_popular_products_category ON mv_popular_products(category_id);

-- Vista per statistiche vendite per artista
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_artist_stats AS
SELECT 
    a.id,
    a.name,
    a.location,
    COUNT(DISTINCT p.id) as total_products,
    COUNT(DISTINCT oi.order_id) as total_orders,
    SUM(oi.quantity * oi.price) as total_revenue,
    AVG(r.rating) as avg_rating,
    COUNT(r.id) as total_reviews
FROM artists a
LEFT JOIN products p ON a.id = p.artist_id AND p.is_active = true
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN reviews r ON p.id = r.product_id
GROUP BY a.id, a.name, a.location;

-- Vista per statistiche categorie
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_category_stats AS
SELECT 
    c.id,
    c.name,
    COUNT(DISTINCT p.id) as total_products,
    COUNT(DISTINCT oi.order_id) as total_orders,
    SUM(oi.quantity * oi.price) as total_revenue,
    AVG(p.price) as avg_price,
    MIN(p.price) as min_price,
    MAX(p.price) as max_price
FROM categories c
LEFT JOIN products p ON c.id = p.category_id AND p.is_active = true
LEFT JOIN order_items oi ON p.id = oi.product_id
GROUP BY c.id, c.name;

-- ==============================================
-- FUNZIONI PER PERFORMANCE OTTIMIZZATE
-- ==============================================

-- Funzione per ricerca prodotti ottimizzata
CREATE OR REPLACE FUNCTION search_products(
    search_term TEXT DEFAULT '',
    category_id_param VARCHAR(10) DEFAULT NULL,
    artist_id_param VARCHAR(10) DEFAULT NULL,
    min_price_param DECIMAL DEFAULT NULL,
    max_price_param DECIMAL DEFAULT NULL,
    limit_param INTEGER DEFAULT 20,
    offset_param INTEGER DEFAULT 0
)
RETURNS TABLE (
    id VARCHAR(10),
    name VARCHAR(200),
    price DECIMAL(10,2),
    image_urls JSON,
    category_name VARCHAR(100),
    artist_name VARCHAR(200),
    artist_location VARCHAR(100),
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.name,
        p.price,
        p.image_urls,
        c.name as category_name,
        a.name as artist_name,
        a.location as artist_location,
        CASE 
            WHEN search_term = '' THEN 1.0
            ELSE ts_rank(to_tsvector('italian', p.name || ' ' || COALESCE(p.short_description, '')), plainto_tsquery('italian', search_term))
        END as rank
    FROM products p
    JOIN categories c ON p.category_id = c.id
    JOIN artists a ON p.artist_id = a.id
    WHERE p.is_active = true
        AND (search_term = '' OR to_tsvector('italian', p.name || ' ' || COALESCE(p.short_description, '')) @@ plainto_tsquery('italian', search_term))
        AND (category_id_param IS NULL OR p.category_id = category_id_param)
        AND (artist_id_param IS NULL OR p.artist_id = artist_id_param)
        AND (min_price_param IS NULL OR p.price >= min_price_param)
        AND (max_price_param IS NULL OR p.price <= max_price_param)
    ORDER BY rank DESC, p.created_at DESC
    LIMIT limit_param
    OFFSET offset_param;
END;
$$ LANGUAGE plpgsql;

-- Funzione per ottenere prodotti correlati
CREATE OR REPLACE FUNCTION get_related_products(
    product_id_param VARCHAR(10),
    limit_param INTEGER DEFAULT 4
)
RETURNS TABLE (
    id VARCHAR(10),
    name VARCHAR(200),
    price DECIMAL(10,2),
    image_urls JSON,
    similarity REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p2.id,
        p2.name,
        p2.price,
        p2.image_urls,
        CASE 
            WHEN p1.category_id = p2.category_id AND p1.artist_id = p2.artist_id THEN 1.0
            WHEN p1.category_id = p2.category_id THEN 0.8
            WHEN p1.artist_id = p2.artist_id THEN 0.6
            ELSE 0.3
        END as similarity
    FROM products p1
    CROSS JOIN products p2
    WHERE p1.id = product_id_param
        AND p2.id != product_id_param
        AND p2.is_active = true
        AND (p1.category_id = p2.category_id OR p1.artist_id = p2.artist_id)
    ORDER BY similarity DESC, p2.created_at DESC
    LIMIT limit_param;
END;
$$ LANGUAGE plpgsql;

-- ==============================================
-- TRIGGER PER AGGIORNAMENTO AUTOMATICO VISTE
-- ==============================================

-- Funzione per refresh delle viste materializzate
CREATE OR REPLACE FUNCTION refresh_materialized_views()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW mv_popular_products;
    REFRESH MATERIALIZED VIEW mv_artist_stats;
    REFRESH MATERIALIZED VIEW mv_category_stats;
END;
$$ LANGUAGE plpgsql;

-- Trigger per aggiornare le viste quando cambiano i dati
CREATE OR REPLACE FUNCTION trigger_refresh_views()
RETURNS trigger AS $$
BEGIN
    -- Refresh delle viste in modo asincrono (non bloccare le operazioni)
    PERFORM pg_notify('refresh_views', '');
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Applica il trigger alle tabelle rilevanti
DROP TRIGGER IF EXISTS trigger_products_refresh ON products;
CREATE TRIGGER trigger_products_refresh
    AFTER INSERT OR UPDATE OR DELETE ON products
    FOR EACH STATEMENT
    EXECUTE FUNCTION trigger_refresh_views();

DROP TRIGGER IF EXISTS trigger_order_items_refresh ON order_items;
CREATE TRIGGER trigger_order_items_refresh
    AFTER INSERT OR UPDATE OR DELETE ON order_items
    FOR EACH STATEMENT
    EXECUTE FUNCTION trigger_refresh_views();

DROP TRIGGER IF EXISTS trigger_reviews_refresh ON reviews;
CREATE TRIGGER trigger_reviews_refresh
    AFTER INSERT OR UPDATE OR DELETE ON reviews
    FOR EACH STATEMENT
    EXECUTE FUNCTION trigger_refresh_views();

-- ==============================================
-- CONFIGURAZIONI PERFORMANCE
-- ==============================================

-- Configurazioni per migliorare le performance
-- (Queste dovrebbero essere configurate nel postgresql.conf)

-- shared_buffers = 256MB (25% della RAM)
-- effective_cache_size = 1GB (75% della RAM)
-- work_mem = 4MB
-- maintenance_work_mem = 64MB
-- random_page_cost = 1.1 (per SSD)
-- effective_io_concurrency = 200 (per SSD)

-- ==============================================
-- STATISTICHE E ANALISI
-- ==============================================

-- Funzione per analizzare le performance delle query
CREATE OR REPLACE FUNCTION analyze_query_performance()
RETURNS TABLE (
    query_text TEXT,
    calls BIGINT,
    total_time DOUBLE PRECISION,
    mean_time DOUBLE PRECISION,
    rows BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        query,
        calls,
        total_time,
        mean_time,
        rows
    FROM pg_stat_statements
    WHERE query LIKE '%products%' OR query LIKE '%orders%' OR query LIKE '%users%'
    ORDER BY total_time DESC
    LIMIT 10;
END;
$$ LANGUAGE plpgsql;

-- ==============================================
-- PULIZIA E MANUTENZIONE
-- ==============================================

-- Funzione per pulizia periodica
CREATE OR REPLACE FUNCTION maintenance_cleanup()
RETURNS void AS $$
BEGIN
    -- Aggiorna le statistiche delle tabelle
    ANALYZE products;
    ANALYZE categories;
    ANALYZE artists;
    ANALYZE users;
    ANALYZE orders;
    ANALYZE order_items;
    
    -- Refresh delle viste materializzate
    PERFORM refresh_materialized_views();
    
    -- Pulisce le query vecchie dalle statistiche
    PERFORM pg_stat_statements_reset();
END;
$$ LANGUAGE plpgsql;

-- ==============================================
-- COMMENTI E DOCUMENTAZIONE
-- ==============================================

COMMENT ON FUNCTION search_products IS 'Funzione ottimizzata per ricerca prodotti con full-text search e filtri';
COMMENT ON FUNCTION get_related_products IS 'Funzione per ottenere prodotti correlati basati su categoria e artista';
COMMENT ON FUNCTION refresh_materialized_views IS 'Funzione per aggiornare tutte le viste materializzate';
COMMENT ON FUNCTION maintenance_cleanup IS 'Funzione per manutenzione periodica del database';

COMMENT ON MATERIALIZED VIEW mv_popular_products IS 'Vista materializzata con statistiche prodotti popolari';
COMMENT ON MATERIALIZED VIEW mv_artist_stats IS 'Vista materializzata con statistiche venditori';
COMMENT ON MATERIALIZED VIEW mv_category_stats IS 'Vista materializzata con statistiche categorie';

-- ==============================================
-- ESEMPI DI UTILIZZO
-- ==============================================

-- Esempio di ricerca prodotti
-- SELECT * FROM search_products('ceramica', 'CAT001', NULL, 10, 100, 20, 0);

-- Esempio di prodotti correlati
-- SELECT * FROM get_related_products('PROD001', 4);

-- Esempio di refresh manuale viste
-- SELECT refresh_materialized_views();

-- Esempio di manutenzione
-- SELECT maintenance_cleanup();

-- ==============================================
-- MONITORING PERFORMANCE
-- ==============================================

-- Query per monitorare le performance
-- SELECT * FROM analyze_query_performance();

-- Query per vedere le dimensioni delle tabelle
-- SELECT 
--     schemaname,
--     tablename,
--     pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
-- FROM pg_tables 
-- WHERE schemaname = 'public'
-- ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Query per vedere l'utilizzo degli indici
-- SELECT 
--     indexname,
--     idx_tup_read,
--     idx_tup_fetch
-- FROM pg_stat_user_indexes
-- ORDER BY idx_tup_read DESC;

