// TypeScript interfaces for Home Content Management

export interface LogoSettings {
    logoType: "svg" | "image";
    logoColor: string; // Hex color or filter string
    logoMode: "custom" | "white" | "black" | "original";
    logoFilter: string; // For image based logos (grayscale, etc)
    updatedAt: number;
}

export interface LogoFormData {
    logoType: "svg" | "image";
    logoColor: string;
    logoMode: "custom" | "white" | "black" | "original";
    logoFilter: string;
}

export interface Highlight {
    id: string;
    title: string;
    description: string;
    iconName: string; // e.g., "Truck", "ShieldCheck", "Award", "Headset"
    order: number;
    enabled: boolean;
    createdAt: number;
    updatedAt: number;
}

// Styling Interface
export interface StylingFields {
    titleColor?: string;
    descriptionColor?: string;
    textAlign?: 'left' | 'center' | 'right';
    fontSize?: 'small' | 'medium' | 'large';
    grayscale?: boolean;
    brightness?: number;
    contrast?: number;
    imageHeight?: string; // e.g. "500px", "50vh", "auto"
    imageWidth?: string; // e.g. "100%", "auto"
    imagePosition?: string; // object-position e.g. "center", "top", "bottom"
}

export interface Category extends StylingFields {
    id: string;
    name: string;
    imageUrl: string;
    order: number;
    enabled: boolean;
    createdAt: number;
    updatedAt: number;
}

export interface BrandStory extends StylingFields {
    heading: string;
    description: string;
    imageUrl: string;
    ctaText: string;
    ctaLink: string;
    buttonBgColor?: string;
    buttonTextColor?: string;
    updatedAt: number;
}

export interface LamborghiniStyleSection extends StylingFields {
    heading: string; // e.g., "UNLEASH YOUR TRUE STYLE"
    subHeading?: string; // Background text e.g., "TXAA PREMIUM"
    imageUrl: string;
    ctaText: string;
    ctaLink: string;
    secondaryCtaText?: string;
    updatedAt: number;
}

export interface HighlightFormData {
    title: string;
    description: string;
    iconName: string;
    order: number;
    enabled: boolean;
}

export interface CategoryFormData extends StylingFields {
    name: string;
    imageUrl: string;
    order: number;
    enabled: boolean;
}

export interface BrandStoryFormData extends StylingFields {
    heading: string;
    description: string;
    imageUrl: string;
    ctaText: string;
    ctaLink: string;
    buttonBgColor?: string;
    buttonTextColor?: string;
}

export interface LamborghiniStyleSectionFormData extends StylingFields {
    heading: string;
    subHeading?: string;
    imageUrl: string;
    ctaText: string;
    ctaLink: string;
    secondaryCtaText?: string;
}

// Available icon names for highlights
export const AVAILABLE_ICONS = [
    'Truck',
    'ShieldCheck',
    'Award',
    'Headset',
    'Zap',
    'Star',
    'Heart',
    'Package',
    'Clock',
    'Check'
] as const;

export interface CategoryTabItem extends StylingFields {
    id: string;
    group: string; // e.g., "INTERIOR", "EXTERIOR"
    name: string;
    image: string;
    link: string;
    createdAt: number;
    updatedAt: number;
}

export interface CategoryTabItemFormData extends StylingFields {
    group: string;
    name: string;
    image: string;
    link: string;
}

export const CATEGORY_TABS = [
    "INTERIOR",
    "EXTERIOR",
    "LIGHTING",
    "CAR UTILITY",
    "CAR ELECTRONICS",
    "CAR CARE & STYLING"
] as const;

export interface HeroSlide {
    id: string;
    imageUrl: string;
    heading: string;
    subtext: string;
    ctaText?: string;
    ctaLink?: string;
    subtitle?: string; // Optional: "NEW COLLECTION"
    tag?: string;      // Optional: "LIMITED EDITION"
    discount?: string; // Optional: "30% OFF"
    textColor?: "text-white" | "text-black";
    bgColor?: string;  // Hex for background/overlay if no image or for discount badge
    order: number;
    enabled: boolean;
    createdAt?: number;
    updatedAt?: number;
}

export interface HeroSlideFormData {
    imageUrl: string;
    heading: string;
    subtext: string;
    ctaText?: string;
    ctaLink?: string;
    subtitle?: string;
    tag?: string;
    discount?: string;
    textColor?: "text-white" | "text-black";
    bgColor?: string;
    order: number;
    enabled: boolean;
}

