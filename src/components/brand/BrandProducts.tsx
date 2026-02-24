
import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, FreeMode } from 'swiper/modules';
import 'swiper/swiper-bundle.css';
import { rtdb } from "@/firebase/config";
import { ref, get, child } from "firebase/database";
import ProductCard from "@/components/shop/ProductCard";
import type { Product } from "@/types/product";
import { PackageX, MoveRight, ChevronDown } from "lucide-react";

interface BrandProductsProps {
    brandId: string;
    brandSlug?: string;
    initialCategory?: string;
    products?: Product[];
}

export default function BrandProducts({ brandId, brandSlug, initialCategory = "all", products: initialProducts }: BrandProductsProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    const [priceRange, setPriceRange] = useState<string>("all");
    const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);

    useEffect(() => {
        const fetchBrandData = async () => {
            try {
                const dbRef = ref(rtdb);
                const snapshot = await get(child(dbRef, "products"));
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    const productList = Object.entries(data as Record<string, Omit<Product, 'id'>>).map(([id, prod]) => ({
                        id,
                        ...prod
                    })) as Product[];

                    const brandProducts = productList.filter(p => {
                        const pid = p.brandId?.toLowerCase();
                        const bId = brandId.toLowerCase();
                        const bSlug = brandSlug?.toLowerCase();
                        return pid === bId || (bSlug && pid === bSlug);
                    });

                    setProducts(brandProducts);
                    setFilteredProducts(brandProducts);
                }
            } catch (error) {
                console.error("Error fetching brand products:", error);
            } finally {
                setLoading(false);
            }
        };

        // If initialProducts is provided AND has length, use it. 
        // If it's empty, we might still want to try fetching if we think there should be more,
        // but usually empty means the parent already fetched and found nothing.
        // However, the common issue is that the parent fetched but with wrong criteria.

        if (initialProducts && initialProducts.length > 0) {
            setProducts(initialProducts);
            setFilteredProducts(initialProducts);
            setLoading(false);
        } else {
            // Either not provided or empty - fetch to be sure
            fetchBrandData();
        }
    }, [brandId, brandSlug, initialProducts]);

    useEffect(() => {
        let result = [...products];
        if (priceRange !== "all") {
            const [min, max] = priceRange.split("-").map(Number);
            result = result.filter(p => {
                const price = p.prices?.IN || p.price;
                return max ? (price >= min && price <= max) : (price >= min);
            });
        }
        if (selectedCategory !== "all") {
            result = result.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
        }
        setFilteredProducts(result);
    }, [priceRange, selectedCategory, products]);

    const categories = Array.from(new Set(products.map(p => p.category)));

    if (loading) return (
        <div className="py-32 bg-[#0A0A0B] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <section className="py-32 bg-[#0A0A0B] overflow-hidden relative border-t border-white/5">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-500/5 blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="h-[1px] w-8 bg-[#3B82F6]"></span>
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500">Live Inventory ({products.length})</span>
                        </div>
                        <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white leading-none">The Collection</h3>
                    </div>

                    <div className="flex flex-wrap gap-4">
                        <div className="relative group">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="appearance-none h-12 pl-6 pr-10 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-white outline-none focus:border-blue-500 transition-all cursor-pointer"
                            >
                                <option value="all" className="bg-[#0A0A0B]">All Categories</option>
                                {categories.map(c => <option key={c} value={c} className="bg-[#0A0A0B]">{c}</option>)}
                            </select>
                            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                        </div>

                        <div className="relative group">
                            <select
                                value={priceRange}
                                onChange={(e) => setPriceRange(e.target.value)}
                                className="appearance-none h-12 pl-6 pr-10 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-white outline-none focus:border-blue-500 transition-all cursor-pointer"
                            >
                                <option value="all" className="bg-[#0A0A0B]">Price: All</option>
                                <option value="0-500" className="bg-[#0A0A0B]">Under ₹500</option>
                                <option value="500-1500" className="bg-[#0A0A0B]">₹500 - ₹1,500</option>
                                <option value="1500-5000" className="bg-[#0A0A0B]">₹1,500 - ₹5,000</option>
                                <option value="5000" className="bg-[#0A0A0B]">₹5,000+</option>
                            </select>
                            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {filteredProducts.length > 0 ? (
                    <div className="relative">
                        <Swiper
                            modules={[Autoplay, FreeMode]}
                            slidesPerView={1.2}
                            spaceBetween={20}
                            freeMode={true}
                            loop={filteredProducts.length > 6}
                            autoplay={{
                                delay: 0,
                                disableOnInteraction: false,
                            }}
                            speed={5000}
                            breakpoints={{
                                640: { slidesPerView: 2.5 },
                                1024: { slidesPerView: 4 },
                                1440: { slidesPerView: 5.5 }
                            }}
                            className="product-marquee-swiper !overflow-visible"
                        >
                            {filteredProducts.map((product) => (
                                <SwiperSlide key={product.id} className="pb-12">
                                    <ProductCard product={product} />
                                </SwiperSlide>
                            ))}
                        </Swiper>

                        <div className="flex items-center gap-2 mt-8 text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600">
                            <MoveRight size={14} /> Cinema-Scroll Active
                        </div>
                    </div>
                ) : (
                    <div className="py-32 text-center bg-white/5 rounded-[2rem] border border-dashed border-white/10">
                        <PackageX size={40} className="mx-auto text-zinc-800 mb-6" />
                        <h4 className="text-white font-bold uppercase tracking-widest text-sm mb-2">No Products Found</h4>
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Matching criteria returned 0 results in the archive.</p>
                    </div>
                )}
            </div>

            <style>{`
                .product-marquee-swiper .swiper-wrapper {
                    transition-timing-function: linear !important;
                }
                .product-marquee-swiper .swiper-slide {
                    height: auto !important;
                }
            `}</style>
        </section>
    );
}
