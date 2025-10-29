-- Import completo dati PostgreSQL per ArtistHub

-- Products (semplificati)
INSERT INTO products (id, name, slug, short_description, long_description, price, original_price, sku, stock_quantity, min_stock, image_urls, specifications, material, technique, artist_id, category_id, is_active, is_featured, weight, dimensions, warranty) VALUES
('001', 'Vaso Raku Nebbia', 'vaso-raku-nebbia', 'Vaso in ceramica Raku con smalto opaco', 'Vaso unico realizzato con tecnica Raku tradizionale. Superficie effetto nebbia.', 45.00, 50.00, 'VRK-001', 8, 2, '["/images/products/vaso.jpg"]', '{"altezza": "25cm"}', 'Ceramica Raku', 'Cottura Raku', 'AR1', 'P1', true, true, 1.2, '{"altezza": 25, "larghezza": 18}', '1 anno'),
('002', 'Quadro Sussurri dInchiostro', 'quadro-sussurri', 'Illustrazione astratta', 'Opera darte che cattura movimento attraverso linee fluide.', 120.00, 150.00, 'QSI-002', 3, 1, '["/images/products/quadro.jpg"]', '{"dimensioni": "50x70cm"}', 'Carta, Inchiostro', 'Disegno a mano', 'AR2', 'A1', true, true, 0.8, '{"altezza": 70, "larghezza": 50}', 'Certificato'),
('003', 'Bracciale in lino e rame', 'bracciale-lino-rame', 'Bracciale artigianale', 'Bracciale unico che combina lino e rame.', 28.00, 35.00, 'BLR-003', 12, 3, '["/images/products/bracciale.jpg"]', '{"circonferenza": "16-20cm"}', 'Lino + rame', 'Tessitura', 'AR3', 'C1', true, true, 0.1, '{"diametro": 18}', '3 mesi'),
('004', 'Piatti in ceramica', 'piatti-ceramica', 'Set piatti ceramica', 'Set di 4 piatti in ceramica artigianale', 35.00, 40.00, 'PCE-004', 15, 5, '["/images/products/piatti.jpg"]', '{"set": "4 pezzi"}', 'Ceramica', 'Tornio', 'AR1', 'P1', true, false, 2.5, '{"diametro": 20}', '2 anni'),
('005', 'Illustrazione Abstract Blue', 'illustrazione-abstract', 'Stampa artistica', 'Stampa ad alta risoluzione di illustrazione astratta', 25.00, 30.00, 'IAB-005', 10, 3, '["/images/products/abstract.jpg"]', '{"formato": "A3"}', 'Carta, Inchiostro', 'Stampa digitale', 'AR2', 'A1', true, false, 0.2, '{"altezza": 42, "larghezza": 30}', 'None'),
('006', 'Gioielli in argento', 'gioielli-argento', 'Collezione argento', 'Gioielli in argento 925 realizzati a mano', 55.00, 70.00, 'GAR-006', 8, 2, '["/images/products/gioielli.jpg"]', '{"purezza": "925"}', 'Argento', 'Lavorazione a mano', 'AR3', 'C1', true, true, 0.3, '{"lunghezza": 45}', 'Garanzia vita'),
('007', 'Ciotola ceramica', 'ciotola-ceramica', 'Ciotola unica', 'Ciotola artigianale realizzata a mano', 18.00, 22.00, 'CIT-007', 20, 5, '["/images/products/ciotola.jpg"]', '{"capacita": "500ml"}', 'Ceramica', 'Tornio', 'AR4', 'P1', true, false, 0.6, '{"diametro": 15}', '1 anno'),
('008', 'Quadro Moderno', 'quadro-moderno', 'Arte contemporanea', 'Quadro di arte contemporanea su tela', 95.00, 120.00, 'QMD-008', 5, 1, '["/images/products/quadro-moderno.jpg"]', '{"dimensioni": "40x60cm"}', 'Tela, Acrilico', 'Pittura', 'AR5', 'A1', true, false, 1.0, '{"altezza": 60, "larghezza": 40}', 'Certificato'),
('009', 'Accessori moda', 'accessori-moda', 'Set accessori', 'Set completo accessori moda sostenibile', 42.00, 50.00, 'AMD-009', 12, 3, '["/images/products/accessori.jpg"]', '{"set": "3 pezzi"}', 'Vari', 'Cucito a mano', 'AR8', 'F1', true, false, 0.8, '{"lunghezza": 30}', '1 anno'),
('010', 'Libro artigianale', 'libro-artigianale', 'Edizione limitata', 'Libro rilegato a mano edizione limitata', 32.00, 38.00, 'LAR-010', 7, 2, '["/images/products/libro.jpg"]', '{"pagine": "120"}', 'Carta, Pelle', 'Rilegatura', 'AR11', 'B1', true, false, 0.5, '{"altezza": 25, "larghezza": 18}', 'None');

-- Verifica conteggio
SELECT 'Categories' as tipo, COUNT(*) as quantita FROM categories
UNION ALL SELECT 'Artists', COUNT(*) FROM artists
UNION ALL SELECT 'Products', COUNT(*) FROM products
UNION ALL SELECT 'FAQs', COUNT(*) FROM faqs;

