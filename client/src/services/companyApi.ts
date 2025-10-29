import axios, { AxiosInstance, AxiosResponse } from 'axios';

interface CompanyProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  category_id: string;
  category_name?: string;
  artist_id?: string;
  artist_name?: string;
  company_id: string;
  stock_quantity: number;
  images: string[];
  specifications: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface CompanyOrder {
  id: string;
  user_id: string;
  company_id: string;
  status: string;
  total_amount: number;
  shipping_address: string;
  created_at: string;
  first_name?: string;
  last_name?: string;
  customer_email?: string;
  items_count: number;
}

interface CompanyStats {
  products: {
    total_products: number;
    active_products: number;
    in_stock_products: number;
    average_price: number;
  };
  orders: {
    total_orders: number;
    completed_orders: number;
    pending_orders: number;
    total_revenue: number;
  };
  monthly: Array<{
    month: string;
    orders_count: number;
    revenue: number;
  }>;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

class CompanyApiService {
  private api: AxiosInstance;
  private companyId: string;
  private token: string;

  constructor(companyId: string, token: string) {
    this.companyId = companyId;
    this.token = token;
    
    this.api = axios.create({
      baseURL: 'http://localhost:3001/api/companies',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    // Interceptor per gestire errori
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('Company API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // PRODOTTI
  async getProducts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    status?: string;
  }): Promise<ApiResponse<{ products: CompanyProduct[]; pagination: PaginationInfo }>> {
    const response: AxiosResponse = await this.api.get(`/${this.companyId}/products`, { params });
    return response.data;
  }

  async getProduct(productId: string): Promise<ApiResponse<CompanyProduct>> {
    const response: AxiosResponse = await this.api.get(`/${this.companyId}/products/${productId}`);
    return response.data;
  }

  async createProduct(productData: Partial<CompanyProduct>): Promise<ApiResponse<CompanyProduct>> {
    const response: AxiosResponse = await this.api.post(`/${this.companyId}/products`, productData);
    return response.data;
  }

  async updateProduct(productId: string, updateData: Partial<CompanyProduct>): Promise<ApiResponse<CompanyProduct>> {
    const response: AxiosResponse = await this.api.put(`/${this.companyId}/products/${productId}`, updateData);
    return response.data;
  }

  async deleteProduct(productId: string): Promise<ApiResponse<null>> {
    const response: AxiosResponse = await this.api.delete(`/${this.companyId}/products/${productId}`);
    return response.data;
  }

  // ORDINI
  async getOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<ApiResponse<{ orders: CompanyOrder[]; pagination: PaginationInfo }>> {
    const response: AxiosResponse = await this.api.get(`/${this.companyId}/orders`, { params });
    return response.data;
  }

  // STATISTICHE
  async getStats(): Promise<ApiResponse<CompanyStats>> {
    const response: AxiosResponse = await this.api.get(`/${this.companyId}/stats`);
    return response.data;
  }

  // CATEGORIE
  async getCategories(): Promise<ApiResponse<Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
    seller_type: string;
    products_count: number;
  }>>> {
    const response: AxiosResponse = await this.api.get(`/${this.companyId}/categories`);
    return response.data;
  }

  // UTILITY
  updateToken(newToken: string): void {
    this.token = newToken;
    this.api.defaults.headers['Authorization'] = `Bearer ${newToken}`;
  }

  updateCompanyId(newCompanyId: string): void {
    this.companyId = newCompanyId;
  }
}

// Hook React per utilizzare il servizio
export const useCompanyApi = (companyId: string, token: string) => {
  const apiService = new CompanyApiService(companyId, token);
  
  return {
    // Prodotti
    getProducts: apiService.getProducts.bind(apiService),
    getProduct: apiService.getProduct.bind(apiService),
    createProduct: apiService.createProduct.bind(apiService),
    updateProduct: apiService.updateProduct.bind(apiService),
    deleteProduct: apiService.deleteProduct.bind(apiService),
    
    // Ordini
    getOrders: apiService.getOrders.bind(apiService),
    
    // Statistiche
    getStats: apiService.getStats.bind(apiService),
    
    // Categorie
    getCategories: apiService.getCategories.bind(apiService),
    
    // Utility
    updateToken: apiService.updateToken.bind(apiService),
    updateCompanyId: apiService.updateCompanyId.bind(apiService),
  };
};

export default CompanyApiService;
export type { CompanyProduct, CompanyOrder, CompanyStats, PaginationInfo, ApiResponse };



