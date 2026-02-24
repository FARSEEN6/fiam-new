export type CountryCode = 'IN' | 'AE' | 'OM';

export interface Country {
    code: CountryCode;
    name: string;
    currency: string;
    symbol: string;
    flag: string;
}

export const COUNTRIES: Record<CountryCode, Country> = {
    IN: { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', flag: '🇮🇳' },
    AE: { code: 'AE', name: 'UAE', currency: 'AED', symbol: 'د.إ', flag: '🇦🇪' },
    OM: { code: 'OM', name: 'Oman', currency: 'OMR', symbol: 'ر.ع.', flag: '🇴🇲' }
};
