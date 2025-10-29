export interface ProductSearchParams {
    searchTerm?: string;
    categoryId?: string;
    artistId?: string;
    minPrice?: number;
    maxPrice?: number;
    limit?: number;
    offset?: number;
}
export interface ProductSearchResult {
    id: string;
    name: string;
    price: number;
    imageUrls: any;
    categoryName: string;
    artistName: string;
    artistLocation: string;
    rank: number;
}
export interface RelatedProduct {
    id: string;
    name: string;
    price: number;
    imageUrls: any;
    similarity: number;
}
export declare class ProductService {
    private static instance;
    private db;
    private constructor();
    static getInstance(): ProductService;
    searchProducts(params: ProductSearchParams): Promise<ProductSearchResult[]>;
    getRelatedProducts(productId: string, limit?: number): Promise<RelatedProduct[]>;
    getPopularProducts(limit?: number): Promise<any[]>;
    getProductsByCategory(categoryId: string, limit?: number): Promise<any[]>;
    getArtistStats(artistId: string): Promise<any>;
    getCategoryStats(categoryId: string): Promise<any>;
    getProductsPaginated(page?: number, limit?: number): Promise<{
        products: any[];
        total: number;
        pages: number;
    }>;
    getFeaturedProducts(limit?: number): Promise<any[]>;
    getLowStockProducts(): Promise<any[]>;
    refreshMaterializedViews(): Promise<void>;
    performMaintenance(): Promise<void>;
    analyzeQueryPerformance(): Promise<any[]>;
}
//# sourceMappingURL=product.service.d.ts.map