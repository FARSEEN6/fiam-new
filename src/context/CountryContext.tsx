import React, { createContext, useContext, useState, useEffect } from 'react';
import { COUNTRIES } from '@/constants/countries';
import type { Country, CountryCode } from '@/constants/countries';

export { COUNTRIES };
export type { Country, CountryCode };

interface CountryContextType {
    country: Country;
    setCountry: (code: CountryCode) => void;
    isInitialized: boolean;
}

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export const CountryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [country, setCountryState] = useState<Country>(() => {
        const storedCountry = localStorage.getItem('selectedCountry') as CountryCode;
        return (storedCountry && COUNTRIES[storedCountry]) ? COUNTRIES[storedCountry] : COUNTRIES.IN;
    });
    const [isInitialized, setIsInitialized] = useState(true);

    useEffect(() => {
        // Optional: Add logic here if you strictly need to check for "initialization" after mount
        // or for the unimplemented GeoIP detection.
        // For now, since we lazily initialize, isInitialized can be true immediately.
    }, []);

    const setCountry = (code: CountryCode) => {
        if (COUNTRIES[code]) {
            setCountryState(COUNTRIES[code]);
            localStorage.setItem('selectedCountry', code);
            setIsInitialized(true);
        }
    };

    return (
        <CountryContext.Provider value={{ country, setCountry, isInitialized }}>
            {children}
        </CountryContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCountry = () => {
    const context = useContext(CountryContext);
    if (!context) throw new Error('useCountry must be used within a CountryProvider');
    return context;
};
