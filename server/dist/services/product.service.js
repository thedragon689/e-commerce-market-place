"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const database_service_1 = require("./database.service");
class ProductService {
    constructor() {
        this.db = database_service_1.DatabaseService.getInstance();
    }
    static getInstance() {
        if (!ProductService.instance) {
            ProductService.instance = new ProductService();
        }
        return ProductService.instance;
    }
    async searchProducts(params) {
        const { searchTerm = '', categoryId, artistId, minPrice, maxPrice, limit = 20, offset = 0 } = params;
        const query = `
      SELECT * FROM search_products($1, $2, $3, $4, $5, $6, $7)
    `;
        const result = await this.db.query(query, [
            searchTerm,
            categoryId,
            artistId,
            minPrice,
            maxPrice,
            limit,
            offset
        ]);
        return result.rows;
    }
    async getRelatedProducts(productId, limit = 4) {
        const query = `
      SELECT * FROM get_related_products($1, $2)
    `;
        const result = await this.db.query(query, [productId, limit]);
        return result.rows;
    }
    async getPopularProducts(limit = 10) {
        const query = `
      SELECT * FROM mv_popular_products 
      ORDER BY order_count DESC, total_sold DESC 
      LIMIT $1
    `;
        const result = await this.db.query(query, [limit]);
        return result.rows;
    }
    async getProductsByCategory(categoryId, limit = 20) {
        const query = `
      SELECT * FROM mv_popular_products 
      WHERE category_id = $1 
      ORDER BY order_count DESC 
      LIMIT $2
    `;
        const result = await this.db.query(query, [categoryId, limit]);
        return result.rows;
    }
    async getArtistStats(artistId) {
        const query = `
      SELECT * FROM mv_artist_stats 
      WHERE id = $1
    `;
        const result = await this.db.query(query, [artistId]);
        return result.rows[0] || null;
    }
    async getCategoryStats(categoryId) {
        const query = `
      SELECT * FROM mv_category_stats 
      WHERE id = $1
    `;
        const result = await this.db.query(query, [categoryId]);
        return result.rows[0] || null;
    }
    async getProductsPaginated(page = 1, limit = 20) {
        const offset = (page - 1) * limit;
        const countQuery = `
      SELECT COUNT(*) as total 
      FROM products p 
      WHERE p.is_active = true
    `;
        const productsQuery = `
      SELECT 
        p.*,
        c.name as category_name,
        a.name as artist_name,
        a.location as artist_location
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN artists a ON p.artist_id = a.id
      WHERE p.is_active = true
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2
    `;
        const [countResult, productsResult] = await Promise.all([
            this.db.query(countQuery),
            this.db.query(productsQuery, [limit, offset])
        ]);
        const total = parseInt(countResult.rows[0].total);
        const pages = Math.ceil(total / limit);
        return {
            products: productsResult.rows,
            total,
            pages
        };
    }
    async getFeaturedProducts(limit = 8) {
        const query = `
      SELECT 
        p.*,
        c.name as category_name,
        a.name as artist_name,
        a.location as artist_location
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN artists a ON p.artist_id = a.id
      WHERE p.is_active = true AND p.is_featured = true
      ORDER BY p.created_at DESC
      LIMIT $1
    `;
        const result = await this.db.query(query, [limit]);
        return result.rows;
    }
    async getLowStockProducts() {
        const query = `
      SELECT 
        p.*,
        c.name as category_name,
        a.name as artist_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN artists a ON p.artist_id = a.id
      WHERE p.is_active = true 
        AND p.stock_quantity <= p.min_stock
      ORDER BY p.stock_quantity ASC
    `;
        const result = await this.db.query(query);
        return result.rows;
    }
    async refreshMaterializedViews() {
        const query = `SELECT refresh_materialized_views()`;
        await this.db.query(query);
    }
    async performMaintenance() {
        const query = `SELECT maintenance_cleanup()`;
        await this.db.query(query);
    }
    async analyzeQueryPerformance() {
        const query = `SELECT * FROM analyze_query_performance()`;
        const result = await this.db.query(query);
        return result.rows;
    }
}
exports.ProductService = ProductService;
//# sourceMappingURL=product.service.js.map