import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ref, get as dbGet, child } from 'firebase/database';
import { rtdb } from '@/firebase/config';
import type { Product } from '@/types/product';

interface ProductState {
    products: Record<string, Product>;
    lastFetched: number | null;
    loading: boolean;
    error: string | null;

    // Actions
    fetchProducts: (force?: boolean) => Promise<void>;
    getProduct: (id: string, force?: boolean) => Promise<Product | null>;
    setProducts: (products: Product[]) => void;
    clearCache: () => void;
}

const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

export const useProductStore = create<ProductState>()(
    persist(
        (set, get) => ({
            products: {},
            lastFetched: null,
            loading: false,
            error: null,

            fetchProducts: async (force = false) => {
                const state = get();
                const now = Date.now();

                // Check if we have valid cache
                if (!force && state.lastFetched && (now - state.lastFetched < CACHE_DURATION) && Object.keys(state.products).length > 0) {
                    return;
                }

                set({ loading: true, error: null });
                try {
                    const dbRef = ref(rtdb);
                    const snapshot = await dbGet(child(dbRef, 'products'));

                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const productsMap: Record<string, Product> = {};

                        Object.entries(data as Record<string, Omit<Product, 'id'>>).forEach(([id, prod]) => {
                            productsMap[id] = { id, ...prod };
                        });

                        set({
                            products: productsMap,
                            lastFetched: now,
                            loading: false
                        });
                    } else {
                        set({ loading: false });
                    }
                } catch (error) {
                    const message = error instanceof Error ? error.message : 'Unknown error';
                    console.error('Error fetching products:', error);
                    set({ error: message, loading: false });
                }
            },

            getProduct: async (id: string, force = false) => {
                const state = get();

                // Return cached product if available and not forced
                if (!force && state.products[id]) {
                    return state.products[id];
                }

                set({ loading: true });
                try {
                    const dbRef = ref(rtdb);
                    const snapshot = await dbGet(child(dbRef, `products/${id}`));

                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const product = { id, ...data };

                        set((state) => ({
                            products: { ...state.products, [id]: product },
                            loading: false
                        }));
                        return product;
                    }
                    set({ loading: false });
                    return null;
                } catch (error) {
                    console.error('Error fetching product:', error);
                    set({ loading: false });
                    return null;
                }
            },

            setProducts: (products: Product[]) => {
                const productsMap: Record<string, Product> = {};
                products.forEach(p => productsMap[p.id] = p);
                set({ products: productsMap, lastFetched: Date.now() });
            },

            clearCache: () => {
                set({ products: {}, lastFetched: null });
            }
        }),
        {
            name: 'product-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);
