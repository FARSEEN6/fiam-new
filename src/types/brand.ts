import type { Product } from "./product";

export interface Brand {
    id: string;
    name: string;
    slug: string;
    logo: string;
    hero: {
        title: string;
        tagline: string;
        images: string[];
    };
    description?: string;
    story?: string;
    storyImage?: string;
    cardImage?: string;
    characterImage?: string;
    products?: object[]; // For now, can be specific if needed
    heroProducts?: Product[]; // Products for the new Swiper hero section
    createdAt?: number;
    updatedAt?: number;
}

export interface BrandFormData {
    name: string;
    slug: string;
    logo: string;
    hero: {
        title: string;
        tagline: string;
        images: string[];
    };
    description?: string;
    story?: string;
    storyImage?: string;
    cardImage?: string;
    characterImage?: string;
    heroProducts?: Product[];
}
