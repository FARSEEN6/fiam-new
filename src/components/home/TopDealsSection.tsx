
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { rtdb } from "@/firebase/config";
import { ref, get, child } from "firebase/database";
import { ArrowRight, Tag } from "lucide-react";
import type { Product } from "@/types/product";

export default function TopDealsSection() {
    const [deals, setDeals] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDeals = async () => {
            // We'll fetch all products and filter client side as currently there is no index on isTopDeal
            // This can be optimized later with a query if needed.
            // Given the Home.tsx fetches all products anyway, we could potentially pass products as prop
            // But to keep it self-contained for now or if we want to fetch separately:
            try {
                const dbRef = ref(rtdb);
                const snapshot = await get(child(dbRef, "products"));
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    const productList = Object.entries(data as Record<string, unknown>).map(([id, prod]) => ({
                        id,
                        ...(prod as Omit<Product, "id">),
                    })).filter(p => p.isTopDeal === true);

                    setDeals(productList);
                }
            } catch (error) {
                console.error("Error fetching top deals:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDeals();
    }, []);

    if (loading || deals.length === 0) return null;

    return (
        <section className="py-24 relative overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
                <div className="flex items-end justify-between mb-16">
                    <div>
                        <span className="text-xs font-bold tracking-[0.3em] uppercase text-blue-500 mb-4 block">
                            Limited Time Offers
                        </span>
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white font-heading uppercase">
                            Top <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Deals</span>
                        </h2>
                    </div>
                    <Link to="/shop" className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors group">
                        View All Offers
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {deals.map(product => (
                        <Link to={`/product/${product.id}`} key={product.id} className="group relative block aspect-[4/5] bg-[#111214] rounded-2xl overflow-hidden border border-white/5 hover:border-blue-500/30 transition-all duration-500 hover:-translate-y-2">
                            {/* Image Container */}
                            <div className="absolute inset-0 w-full h-full">
                                <img
                                    src={product.images?.[0] || product.image || ""}
                                    alt={product.name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                {/* Overlay Gradient */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                                {/* Badge */}
                                <div className="absolute top-4 left-4 bg-blue-600 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-[0.2em] px-3 py-1.5 rounded-sm flex items-center gap-1.5 z-20">
                                    <Tag size={10} fill="currentColor" />
                                    Top Deal
                                </div>

                                {/* Content Inside Image */}
                                <div className="absolute inset-x-0 bottom-0 p-6 z-20 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                                    <div className="mb-4">
                                        <p className="text-[9px] text-blue-400 font-black uppercase tracking-[0.2em] mb-1">{product.category}</p>
                                        <h3 className="text-xl font-black text-white uppercase tracking-tight leading-[1.1]">
                                            {product.name}
                                        </h3>
                                    </div>

                                    <div className="flex items-end justify-between border-t border-white/10 pt-4">
                                        <div className="flex flex-col">
                                            {product.discountPrice ? (
                                                <>
                                                    <span className="text-[10px] line-through text-gray-500 font-bold tracking-widest">₹{product.price.toLocaleString()}</span>
                                                    <span className="text-xl font-black text-white tracking-tighter">₹{product.discountPrice.toLocaleString()}</span>
                                                </>
                                            ) : (
                                                <span className="text-xl font-black text-white tracking-tighter">₹{product.price.toLocaleString()}</span>
                                            )}
                                        </div>
                                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white transform group-hover:rotate-45 transition-transform duration-300">
                                            <ArrowRight size={14} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-12 text-center md:hidden">
                    <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white border-b border-blue-500 pb-1">
                        View All Offers
                        <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
        </section>
    );
}

