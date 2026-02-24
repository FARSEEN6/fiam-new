"use client";

import { createContext, useContext } from "react";

export type Theme = "light" | "dark";

export interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        // Return default values if context is not available (during SSR)
        return {
            theme: "dark" as Theme,
            toggleTheme: () => { },
            setTheme: () => { }
        };
    }
    return context;
}
