import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import * as Icons from "lucide-react";

import HomeHero from "@/components/home/HomeHero";
import BrandStorySection from "@/components/home/BrandStorySection";
import { useHighlights, useBrandStory } from "@/hooks/useHomeContent";
import type { Product } from "@/types/product";
import LamborghiniStyleSection from "@/components/home/LamborghiniStyleSection";
import BrandsSection from "@/components/home/BrandSection";
import ProductCard from "@/components/shop/ProductCard";
import TopDealsSection from "@/components/home/TopDealsSection";
import { useProductStore } from "@/store/useProductStore";
import { useCountry } from "@/context/CountryContext";

import SEO from "@/components/common/SEO";



export default function Home() {
    const { country } = useCountry();

    // Fetch dynamic home content
    const { enabledHighlights } = useHighlights();
    const { story } = useBrandStory();

    const { fetchProducts } = useProductStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch products using Store (handles cache logic)
    useEffect(() => {
        const loadProducts = async () => {
            await fetchProducts();

            const productList = Object.values(useProductStore.getState().products);
            // Sort by createdAt descending (latest first)
            const sortedProducts = productList.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            setProducts(sortedProducts.slice(0, 6)); // Latest 6 products
            setLoading(false);
        };

        loadProducts();
    }, [fetchProducts]);

    const getIcon = (iconName: string) => {
        const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[iconName];
        return IconComponent || Star;
    };

    return (
        <div className="flex flex-col min-h-screen text-[#F5F7FA] selection:bg-[#3B82F6] selection:text-white">
            <SEO
                title="Premium Car Accessories & Modifications"
                description="Upgrade your ride with FIAM's premium range of seat covers, lighting, audio systems, and custom modifications in Tirur."
            />
            {/* Hero Section */}
            <HomeHero />

            {/* Dynamic Brands Section */}
            <BrandsSection />

            {/* Top Deals Section */}
            <TopDealsSection />

            {/* Features Bar */}
            {enabledHighlights.length > 0 && (
                <section className="border-b border-[#262A30] py-16 relative overflow-hidden">
                    <div className="container mx-auto px-6 relative z-10">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            {enabledHighlights.map((highlight) => {
                                const IconComponent = getIcon(highlight.iconName);
                                return (
                                    <div key={highlight.id} className="flex flex-col items-center text-center group">
                                        <div className="w-12 h-12 bg-[#111214] rounded-lg flex items-center justify-center mb-4 border border-[#262A30] group-hover:border-[#3B82F6] transition-all duration-500">
                                            <IconComponent size={18} strokeWidth={1} className="text-[#F5F7FA] group-hover:text-[#3B82F6] transition-colors" />
                                        </div>
                                        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] mb-2 text-[#F5F7FA]">{highlight.title}</h3>
                                        <p className="text-[9px] text-[#9AA0A6] font-medium uppercase tracking-widest leading-relaxed max-w-[150px] opacity-70">{highlight.description}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Custom Style Section */}
            <LamborghiniStyleSection />

            {/* Featured Products */}
            <section className="py-20 relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#262A30] to-transparent opacity-30" />
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <span className="text-[9px] font-bold tracking-[0.4em] uppercase text-[#3B82F6] mb-3 block">New Inventory</span>
                        <h2 className="text-2xl md:text-4xl font-black tracking-tight mb-6 uppercase font-heading text-[#F5F7FA]">Latest Arrivals</h2>
                        <div className="h-px w-12 bg-[#262A30] mx-auto"></div>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-24">
                            <div className="w-12 h-12 border-2 border-[#262A30] border-t-[#3B82F6] rounded-full animate-spin"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                            {products
                                .filter(product => product.availableCountries?.[country.code] !== false)
                                .map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                        </div>
                    )}

                    <div className="text-center mt-16">
                        <Link to="/shop" className="group relative inline-flex items-center gap-3 px-8 py-3 bg-[#3B82F6] text-white font-bold uppercase tracking-[0.2em] text-[9px] hover:bg-[#22D3EE] transition-all rounded-sm">
                            <span className="relative z-10">Explore All Masterpieces</span>
                            <Icons.ArrowRight size={12} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Brand Story */}
            <BrandStorySection story={story} />

        </div>
    );
}
