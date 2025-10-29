export interface CommissionTier {
    id: string;
    name: string;
    baseFee: number;
    benefits: string[];
    badge?: string;
}
export interface ProductCategoryCommission {
    categoryId: string;
    categoryName: string;
    suggestedFee: number;
    notes?: string;
}
export declare const sellerTiers: CommissionTier[];
export declare const categoryCommissions: ProductCategoryCommission[];
export declare function calculateCommission(vendorTier: string, productCategory: string, productPrice: number): {
    commissionPercent: number;
    commissionAmount: number;
    netAmount: number;
    appliedTier: CommissionTier;
    appliedCategory: ProductCategoryCommission;
};
export declare function getNextTier(currentTier: string): CommissionTier | null;
export declare function checkTierEligibility(vendorId: string, currentTier: string): {
    eligible: boolean;
    requirements: string[];
    progress: number;
    nextTier: CommissionTier | null;
};
export declare function getCommissionSummary(vendorTier: string): {
    vendorTier: CommissionTier | undefined;
    categoryCommissions: {
        effectiveFee: number;
        categoryId: string;
        categoryName: string;
        suggestedFee: number;
        notes?: string;
    }[];
    averageFee: number;
};
//# sourceMappingURL=commissionStructure.d.ts.map