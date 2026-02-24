"use client";

import { useEffect, useState, useCallback } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import type { Theme } from "../../context/ThemeContext";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>("dark");
    const [mounted, setMounted] = useState(false);

    // Apply theme to document
    const applyTheme = useCallback((newTheme: Theme) => {
        if (typeof document === "undefined") return;

        const root = document.documentElement;

        if (newTheme === "dark") {
            root.classList.add("dark");
            root.classList.remove("light");
            root.style.colorScheme = "dark";
        } else {
            root.classList.remove("dark");
            root.classList.add("light");
            root.style.colorScheme = "light";
        }

        try {
            localStorage.setItem("foms-theme", newTheme);
        } catch {
            // localStorage not available
        }
    }, []);

    // Initialize theme on mount
    useEffect(() => {
        const timer = setTimeout(() => {
            setMounted(true);

            // Check for saved preference, default to dark
            try {
                const savedTheme = localStorage.getItem("foms-theme") as Theme | null;
                if (savedTheme && (savedTheme === "light" || savedTheme === "dark")) {
                    setThemeState(savedTheme);
                    applyTheme(savedTheme);
                } else {
                    // Default to dark theme for this site
                    setThemeState("dark");
                    applyTheme("dark");
                }
            } catch {
                // localStorage not available (SSR)
                setThemeState("dark");
            }
        }, 0);
        return () => clearTimeout(timer);
    }, [applyTheme]);

    // Update theme when it changes
    useEffect(() => {
        if (mounted) {
            applyTheme(theme);
        }
    }, [theme, mounted, applyTheme]);

    const toggleTheme = useCallback(() => {
        const newTheme = theme === "light" ? "dark" : "light";
        setThemeState(newTheme);
    }, [theme]);

    const setTheme = useCallback((newTheme: Theme) => {
        setThemeState(newTheme);
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
