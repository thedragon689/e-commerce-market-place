export declare const hashPassword: (password: string) => string;
export declare const verifyPassword: (password: string, hashedPassword: string) => boolean;
export declare const ADMIN_DATABASE: {
    users: ({
        id: string;
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: string;
        userType: string;
        privileges: {
            globalAccess: boolean;
            canDeleteUsers: boolean;
            canDeleteCompanies: boolean;
            canDeleteSellers: boolean;
            canDeleteProducts: boolean;
            canManageSystem: boolean;
            canViewAllData: boolean;
            canMakeDecisions: boolean;
        };
        createdAt: string;
        lastLogin: string | null;
    } | {
        id: string;
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: string;
        userType: string;
        createdAt: string;
        lastLogin: string | null;
        privileges?: never;
    })[];
};
export declare const authenticateUser: (email: string, password: string) => {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    userType: string;
    privileges: {
        globalAccess: boolean;
        canDeleteUsers: boolean;
        canDeleteCompanies: boolean;
        canDeleteSellers: boolean;
        canDeleteProducts: boolean;
        canManageSystem: boolean;
        canViewAllData: boolean;
        canMakeDecisions: boolean;
    };
    createdAt: string;
    lastLogin: string | null;
} | {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    userType: string;
    createdAt: string;
    lastLogin: string | null;
    privileges?: never;
} | null;
//# sourceMappingURL=auth.service.d.ts.map