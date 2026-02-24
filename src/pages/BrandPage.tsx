import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { brands } from "@/data/brands";
import { brandService } from "@/lib/brandService";
import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";
import { ref, get, child } from "firebase/database";
import { rtdb } from "@/firebase/config";
import BrandHeroSwiper from "@/components/shop/BrandHeroSwiper";
import BrandStory from "@/components/brand/BrandStory";
import BrandProducts from "@/components/brand/BrandProducts";

import SEO from "@/components/common/SEO";

export default function BrandPage() {
    const { brandSlug } = useParams<{ brandSlug: string }>();
    const [brand, setBrand] = useState<Brand | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [selectedCategory] = useState("all");

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Fetch Brand
                const staticBrand = brands.find(b => b.slug === brandSlug);
                let currentBrand = staticBrand || null;

                if (!currentBrand) {
                    currentBrand = await brandService.getBrandBySlug(brandSlug || "");
                }

                if (currentBrand) {
                    setBrand(currentBrand);

                    // 2. Fetch Brand Products
                    const dbRef = ref(rtdb);
                    const snapshot = await get(child(dbRef, "products"));
                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const productList = Object.entries(data).map(([id, prod]: [string, unknown]) => ({
                            id,
                            ...(prod as object)
                        })) as Product[];

                        const brandProducts = productList.filter(p => {
                            const pid = p.brandId?.toLowerCase();
                            const bId = currentBrand?.id.toLowerCase();
                            const bSlug = currentBrand?.slug.toLowerCase();
                            return pid === bId || (bSlug && pid === bSlug);
                        });
                        setProducts(brandProducts);
                    }
                }
            } catch (error) {
                console.error("Error fetching brand data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        window.scrollTo(0, 0);
    }, [brandSlug]);



    if (loading && !brand) {
        return (
            <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
                <div className="w-16 h-16 border-2 border-[#262A30] border-t-[#3B82F6] rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!brand) {
        return (
            <div className="min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center p-6 text-center">
                <h1 className="text-4xl font-black uppercase tracking-tighter mb-4 text-[#F5F7FA]">Archive Not Found</h1>
                <p className="text-[#9AA0A6] text-xs font-black uppercase tracking-[0.3em] mb-12">The requested automotive jurisdiction does not exist.</p>
                <button
                    onClick={() => navigate("/")}
                    className="h-16 px-12 bg-[#3B82F6] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-full hover:bg-[#22D3EE] transition-all shadow-xl shadow-blue-900/20"
                >
                    Return to Hub
                </button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="bg-[#0A0A0B] text-[#F5F7FA] min-h-screen"
        >
            <SEO
                title={`${brand.name} | Premium Automotive Selection`}
                description={brand.description || `Explore elite ${brand.name} accessories and performance modifications.`}
            />

            {/* Hero Section */}
            <BrandHeroSwiper brand={brand} />

            {/* Brand Story Section */}
            <BrandStory brand={brand} />



            {/* Products Section */}
            <div id="inventory">
                <BrandProducts brandId={brand.id} brandSlug={brand.slug} initialCategory={selectedCategory} products={products} />
            </div>

            {/* Future Footer Section could go here */}
        </motion.div>
    );
}
