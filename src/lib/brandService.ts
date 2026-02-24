import { ref, push, set, get, update, remove } from "firebase/database";
import { rtdb } from "@/firebase/config";
import type { Brand, BrandFormData } from "@/types/brand";

const BRANDS_REF = "brands";

export const brandService = {
    async addBrand(data: BrandFormData): Promise<string> {
        const brandRef = ref(rtdb, BRANDS_REF);
        const newBrandRef = push(brandRef);
        const brandId = newBrandRef.key as string;

        const brand: Brand = {
            id: brandId,
            ...data,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        await set(newBrandRef, brand);
        return brandId;
    },

    async updateBrand(brandId: string, data: Partial<BrandFormData>): Promise<void> {
        const brandRef = ref(rtdb, `${BRANDS_REF}/${brandId}`);
        await update(brandRef, {
            ...data,
            updatedAt: Date.now()
        });
    },

    async deleteBrand(brandId: string): Promise<void> {
        const brandRef = ref(rtdb, `${BRANDS_REF}/${brandId}`);
        await remove(brandRef);
    },

    async getBrands(): Promise<Brand[]> {
        const brandsRef = ref(rtdb, BRANDS_REF);
        const snapshot = await get(brandsRef);
        if (snapshot.exists()) {
            const data = snapshot.val();
            return Object.values(data) as Brand[];
        }
        return [];
    },

    async getBrandById(brandId: string): Promise<Brand | null> {
        const brandRef = ref(rtdb, `${BRANDS_REF}/${brandId}`);
        const snapshot = await get(brandRef);
        if (snapshot.exists()) {
            return snapshot.val() as Brand;
        }
        return null;
    },

    async getBrandBySlug(slug: string): Promise<Brand | null> {
        // Fetch all brands and filter client-side to avoid "Index not defined" error
        // for small collections, this is efficient and avoids rule deployment issues
        const brands = await this.getBrands();
        return brands.find(b => b.slug === slug) || null;
    }
};
