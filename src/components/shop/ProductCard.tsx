import { Link } from "react-router-dom";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import type { Product } from "@/types/product";
import toast from "react-hot-toast";
import { useCountry } from "@/context/CountryContext";
import { motion } from "framer-motion";
import "./ProductCard.css";

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {

    const addToCart = useCartStore((state) => state.addToCart);
    const { country } = useCountry();

    // Check availability
    const isAvailable = product.availableCountries?.[country.code] !== false;

    // Check specific stock for this country
    // If stockStatus exists, use it. Otherwise fall back to global stock > 0
    const hasStock = product.stockStatus
        ? product.stockStatus[country.code]
        : product.stock > 0;

    if (!isAvailable) return null;

    // Get dynamic price
    const currentPrice = product.prices?.[country.code] || product.price;
    const currentDiscountPrice = product.discountPrices?.[country.code] || product.discountPrice;

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        addToCart({
            id: product.id,
            name: product.name,
            price: currentDiscountPrice || currentPrice,
            image: product.images?.[0] || "",
            quantity: 1,
            category: product.category,
            currency: country.currency
        });

        toast.success(`Exclusive access added to cart`);
    };



    const discountPercentage = currentDiscountPrice && currentPrice
        ? Math.round(((currentPrice - currentDiscountPrice) / currentPrice) * 100)
        : 0;

    if (product.characterImage) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative perspective-1000"
            >
                <Link to={`/product/${product.id}`} className="product-pop-card group block overflow-hidden rounded-[1.5rem]">
                    <div className="p-wrapper">
                        <img
                            src={product.images?.[0]}
                            className="p-cover-image"
                            alt={product.name}
                        />
                    </div>

                    <img src={product.characterImage} className="p-character" alt="pop-out" />

                    <div className="p-info">
                        <div className="mb-2">
                            <span className="text-[7px] text-[#9AA0A6] font-black uppercase tracking-[0.4em]">
                                {product.category}
                            </span>
                        </div>
                        <h3 className="font-bold text-lg text-white tracking-tight mb-2">
                            {product.name}
                        </h3>
                        <div className="flex items-center gap-3">
                            <span className="text-xl font-black text-white tracking-tighter">
                                {country.symbol}{(currentDiscountPrice || currentPrice).toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                            </span>
                            {currentDiscountPrice && currentDiscountPrice < currentPrice && (
                                <span className="text-[10px] text-gray-400 line-through font-bold">
                                    {country.symbol}{currentPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                                </span>
                            )}
                        </div>
                    </div>
                </Link>

                <div className="absolute top-4 right-4 flex flex-col gap-2 z-40 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <button
                        onClick={handleAddToCart}
                        disabled={!hasStock}
                        className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-[#3B82F6] transition-colors"
                    >
                        <ShoppingBag size={16} />
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="group relative h-full bg-[#16181D] transition-all duration-700 rounded-[1.5rem] overflow-hidden shadow-sm hover:shadow-xl hover:shadow-[#3B82F6]/10 active:scale-[0.98]"
        >
            <Link to={`/product/${product.id}`} className="block h-full group/card">
                <div className="relative aspect-[4/5] overflow-hidden">
                    {product.images?.[0] ? (
                        <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-110"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#52525B] bg-[#111214]">
                            No Image
                        </div>
                    )}

                    {/* Status Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none z-10 transition-transform duration-500 group-hover:-translate-y-1">
                        {product.isNew && (
                            <span className="bg-[#3B82F6] text-white text-[7px] font-black px-3 py-1 uppercase tracking-[0.25em] rounded-full shadow-lg shadow-blue-900/20">
                                Selection
                            </span>
                        )}
                        {discountPercentage > 0 && (
                            <span className="bg-[#0A0A0B]/80 backdrop-blur-xl text-[#F5F7FA] text-[7px] font-black px-3 py-1 uppercase tracking-[0.25em] rounded-full border border-[#262A30] shadow-md">
                                -{discountPercentage}%
                            </span>
                        )}
                    </div>

                    {/* Out of Stock Overlay */}
                    {!hasStock && (
                        <div className="absolute inset-0 bg-[#0A0A0B]/60 z-20 flex items-center justify-center backdrop-blur-sm">
                            <span className="text-[#F5F7FA] text-[10px] font-black uppercase tracking-[0.2em] border border-[#262A30] px-3 py-1.5 bg-[#0A0A0B]/50 backdrop-blur-md rounded-full shadow-lg">
                                Out of Stock
                            </span>
                        </div>
                    )}

                    {/* Light Vignette Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>

                <div className="p-4 lg:p-5 space-y-1 lg:space-y-2 relative z-10">
                    <div className="flex justify-between items-start">
                        <span className="text-[7px] lg:text-[8px] text-[#9AA0A6] font-black uppercase tracking-[0.4em] font-heading leading-none">
                            {product.category}
                        </span>
                    </div>

                    <h3 className="font-bold text-sm lg:text-base text-[#F5F7FA] tracking-tight leading-tight flex items-center gap-2 transition-colors group-hover/card:text-[#3B82F6]">
                        {product.name}
                        <ArrowUpRight size={14} className="text-[#9AA0A6] opacity-0 -translate-x-1 -translate-y-1 lg:group-hover/card:opacity-100 lg:group-hover/card:translate-x-0 lg:group-hover/card:translate-y-0 transition-all duration-500" />
                    </h3>

                    <div className="flex items-center gap-3 pt-2 border-t border-[#262A30] transition-all duration-700 group-hover/card:border-[#3B82F6]/30">
                        {currentDiscountPrice && currentDiscountPrice < currentPrice ? (
                            <div className="flex items-baseline gap-2">
                                <span className="text-base lg:text-lg font-black text-[#F5F7FA] tracking-tighter">
                                    {country.symbol}{currentDiscountPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                                </span>
                                <span className="text-[9px] lg:text-[10px] text-[#52525B] line-through font-bold tracking-widest uppercase">
                                    {country.symbol}{currentPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                                </span>
                            </div>
                        ) : (
                            <span className="text-base lg:text-lg font-black text-[#F5F7FA] tracking-tighter">
                                {country.symbol}{currentPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                            </span>
                        )}
                    </div>
                </div>
            </Link>

            {/* Floating Action (Only Cart now for cleaner UI) */}
            <div className="absolute bottom-[4.5rem] lg:bottom-24 right-4 z-40 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-500">
                <button
                    onClick={handleAddToCart}
                    disabled={!hasStock}
                    className={`w-10 h-10 lg:w-11 lg:h-11 bg-white/10 lg:bg-black/40 backdrop-blur-2xl border border-white/20 lg:border-white/10 text-white rounded-full flex items-center justify-center hover:bg-[#3B82F6] hover:scale-110 active:scale-95 shadow-2x transition-all duration-300 ${!hasStock ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title="Add to Cart"
                >
                    <ShoppingBag size={18} />
                </button>
            </div>

            {/* Glossy Horizon Edge Highlight */}
            <div className="absolute top-0 left-[-100%] w-full h-full bg-gradient-to-r from-transparent via-white/[0.03] to-transparent skew-x-[-25deg] group-hover:left-[100%] transition-all duration-[1.5s] pointer-events-none" />
        </motion.div>
    );
}

