export interface Product {
    id: string;
    brandId?: string;
    name: string;
    description: string;
    price: number; // Legacy/Default price
    prices?: {
        IN: number;
        AE: number;
        OM: number;
    };
    availableCountries?: {
        IN: boolean;
        AE: boolean;
        OM: boolean;
    };
    discountPrice?: number;
    discountPrices?: {
        IN: number;
        AE: number;
        OM: number;
    };
    stock: number;
    stockStatus?: {
        IN: boolean;
        AE: boolean;
        OM: boolean;
    };
    category: string;
    model?: string; // Car model compatibility (e.g., "swift", "creta", "all")
    images: string[];
    image?: string;
    characterImage?: string;
    rating?: number;
    isNew?: boolean;
    isFeatured?: boolean;
    isTopDeal?: boolean;
    createdAt: number;
    updatedAt: number;
}

export type ProductCategory = string;

export interface ProductFormData {
    name: string;
    brandId: string;
    description: string;
    price: number;
    prices: {
        IN: number;
        AE: number;
        OM: number;
    };
    availableCountries: {
        IN: boolean;
        AE: boolean;
        OM: boolean;
    };
    discountPrice?: number;
    discountPrices?: {
        IN: number;
        AE: number;
        OM: number;
    };
    stock: number;
    stockStatus: {
        IN: boolean;
        AE: boolean;
        OM: boolean;
    };
    category: string;
    model?: string;
    images: string[];
    characterImage?: string;
    isNew?: boolean;
    isFeatured?: boolean;
    isTopDeal?: boolean;
}
