import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ref, get as dbGet, child } from 'firebase/database';
import { rtdb } from '@/firebase/config';
import type { Brand } from '@/types/brand';

interface BrandState {
    brands: Record<string, Brand>;
    lastFetched: number | null;
    loading: boolean;
    error: string | null;

    // Actions
    fetchBrands: (force?: boolean) => Promise<void>;
    getBrandById: (id: string, force?: boolean) => Promise<Brand | null>;
    getBrandBySlug: (slug: string, force?: boolean) => Promise<Brand | null>;
    clearCache: () => void;
}

const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

export const useBrandStore = create<BrandState>()(
    persist(
        (set, get) => ({
            brands: {},
            lastFetched: null,
            loading: false,
            error: null,

            fetchBrands: async (force = false) => {
                const state = get();
                const now = Date.now();

                if (!force && state.lastFetched && (now - state.lastFetched < CACHE_DURATION) && Object.keys(state.brands).length > 0) {
                    return;
                }

                set({ loading: true, error: null });
                try {
                    const dbRef = ref(rtdb);
                    const snapshot = await dbGet(child(dbRef, 'brands'));

                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const brandsMap: Record<string, Brand> = {};

                        Object.entries(data as Record<string, Omit<Brand, 'id'>>).forEach(([id, brand]) => {
                            brandsMap[id] = { id, ...brand };
                        });

                        set({
                            brands: brandsMap,
                            lastFetched: now,
                            loading: false
                        });
                    } else {
                        set({ loading: false });
                    }
                } catch (error) {
                    const message = error instanceof Error ? error.message : 'Unknown error';
                    console.error('Error fetching brands:', error);
                    set({ error: message, loading: false });
                }
            },

            getBrandById: async (id: string, force = false) => {
                const state = get();
                if (!force && state.brands[id]) {
                    return state.brands[id];
                }

                set({ loading: true });
                try {
                    const dbRef = ref(rtdb);
                    const snapshot = await dbGet(child(dbRef, `brands/${id}`));

                    if (snapshot.exists()) {
                        const brand = { id, ...snapshot.val() };
                        set((state) => ({
                            brands: { ...state.brands, [id]: brand },
                            loading: false
                        }));
                        return brand;
                    }
                    set({ loading: false });
                    return null;
                } catch (error) {
                    console.error('Error fetching brand:', error);
                    set({ loading: false });
                    return null;
                }
            },

            getBrandBySlug: async (slug: string, force = false) => {
                const state = get();
                const cached = Object.values(state.brands).find(b => b.slug === slug);

                if (!force && cached) {
                    return cached;
                }

                // If not cached or force, fetch all brands since filtering by slug in RTDB is tricky
                await get().fetchBrands(force);
                return Object.values(get().brands).find(b => b.slug === slug) || null;
            },

            clearCache: () => {
                set({ brands: {}, lastFetched: null });
            }
        }),
        {
            name: 'brand-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);
