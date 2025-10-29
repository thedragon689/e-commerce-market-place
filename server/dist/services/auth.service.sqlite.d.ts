import sqlite3 from 'sqlite3';
export interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone?: string;
    role: 'user' | 'admin';
    status: 'active' | 'inactive' | 'pending' | 'suspended';
    email_verified: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface Company {
    id: string;
    company_name: string;
    email: string;
    contact_person: string;
    phone: string;
    vat_number?: string;
    business_license?: string;
    address: string;
    city: string;
    postal_code: string;
    country: string;
    website?: string;
    description?: string;
    status: 'pending' | 'approved' | 'rejected' | 'suspended';
    subscription_plan: string;
    created_at: Date;
    updated_at: Date;
}
export interface CasualSeller {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    address: string;
    city: string;
    postal_code: string;
    country: string;
    description?: string;
    monthly_limit: number;
    items_sold_this_month: number;
    status: 'active' | 'inactive' | 'suspended';
    created_at: Date;
    updated_at: Date;
}
export interface AuthResult {
    success: boolean;
    message: string;
    data?: {
        user?: User;
        company?: Company;
        token: string;
        refreshToken: string;
    };
}
export declare const initDatabase: () => Promise<void>;
export declare class UserAuthService {
    static loginUser(email: string, password: string): Promise<AuthResult>;
    static registerUser(userData: {
        email: string;
        password: string;
        first_name: string;
        last_name: string;
        phone?: string;
    }): Promise<AuthResult>;
}
export declare class CompanyAuthService {
    static loginCompany(email: string, password: string): Promise<AuthResult>;
    static registerCompany(companyData: {
        company_name: string;
        email: string;
        password: string;
        contact_person: string;
        phone: string;
        vat_number?: string;
        business_license?: string;
        address: string;
        city: string;
        postal_code: string;
        country: string;
        website?: string;
        description?: string;
    }): Promise<AuthResult>;
}
export declare class CasualSellerAuthService {
    static loginCasualSeller(email: string, password: string): Promise<AuthResult>;
    static registerCasualSeller(sellerData: {
        email: string;
        password: string;
        first_name: string;
        last_name: string;
        phone: string;
        address: string;
        city: string;
        postal_code: string;
        country: string;
        description?: string;
    }): Promise<AuthResult>;
}
declare const _default: {
    UserAuthService: typeof UserAuthService;
    CompanyAuthService: typeof CompanyAuthService;
    CasualSellerAuthService: typeof CasualSellerAuthService;
    initDatabase: () => Promise<void>;
    db: sqlite3.Database;
};
export default _default;
//# sourceMappingURL=auth.service.sqlite.d.ts.map