import { useState, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useCartStore } from "@/store/useCartStore";
import toast from "react-hot-toast";
import { Star, Truck, ShieldCheck, Heart, Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";

import type { Product } from "@/types/product";
import { useCountry } from "@/context/CountryContext";
import { useProductStore } from "@/store/useProductStore";
import { motion, AnimatePresence } from "framer-motion";

export default function ProductDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const { getProduct, products } = useProductStore();
    const [product, setProduct] = useState<Product | null>(id ? products[id] : null);
    const [loading, setLoading] = useState(!product);
    const addToCart = useCartStore((state) => state.addToCart);
    const { country } = useCountry();

    // Fetch product from Store (which handles cache/RTDB)
    useEffect(() => {
        const loadProduct = async () => {
            if (!id) {
                setLoading(false);
                return;
            }
            const data = await getProduct(id);
            if (data) {
                setProduct(data);
            }
            setLoading(false);
        };

        loadProduct();
    }, [id, getProduct]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center pt-24">
                <div className="w-12 h-12 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!id || !product) {
        return <Navigate to="/shop" replace />;
    }

    const images = product.images || [];

    // Dynamic price calculation
    const currentPrice = product ? (product.prices?.[country.code as keyof typeof product.prices] || product.price) : 0;
    const currentDiscountPrice = product ? (product.discountPrices?.[country.code as keyof typeof product.discountPrices] || product.discountPrice) : 0;
    const finalPrice = currentDiscountPrice || currentPrice;

    const handleAddToCart = () => {
        if (!product) return;
        addToCart({
            id: product.id,
            name: product.name,
            price: finalPrice,
            image: images[0],
            quantity: quantity,
            category: product.category,
            currency: country.currency
        });
        toast.success(`Exclusive access added to cart`);
    };

    const handleBuyNow = () => {
        if (!product) return;
        addToCart({
            id: product.id,
            name: product.name,
            price: finalPrice,
            image: images[0],
            quantity: quantity,
            category: product.category,
            currency: country.currency
        });
        navigate("/checkout");
    };

    const nextImage = () => {
        setSelectedImage((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
    };

    return (
        <div className="min-h-screen bg-[#0A0A0B] text-[#F5F7FA] pt-20 lg:pt-24 pb-12 lg:pb-20">
            <div className="container mx-auto px-4 lg:px-6">
                {/* Mobile Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="lg:hidden mb-6 flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors py-2 px-4 bg-[#111214] border border-[#262A30] rounded-full w-fit group"
                >
                    <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                    Back
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                    {/* Product Images - Cinematic Gallery */}
                    <div className="space-y-4 lg:sticky lg:top-24">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative aspect-square overflow-hidden bg-[#111214] group rounded-2xl border border-[#262A30] shadow-inner"
                        >
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={selectedImage}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5 }}
                                    src={images[selectedImage]}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                            </AnimatePresence>

                            {/* Status Overlay */}
                            <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none z-10">
                                {product.isNew && (
                                    <span className="bg-[#3B82F6] text-white text-[8px] font-black px-4 py-1.5 uppercase tracking-[0.3em] rounded-full shadow-2xl shadow-blue-900/20">
                                        Selection
                                    </span>
                                )}
                                {currentDiscountPrice ? (
                                    <span className="bg-[#16181D]/80 backdrop-blur-2xl text-[#F5F7FA] text-[8px] font-black px-4 py-1.5 uppercase tracking-[0.3em] rounded-full border border-[#262A30] shadow-sm">
                                        -{Math.round(((currentPrice - currentDiscountPrice) / currentPrice) * 100)}% Reserve
                                    </span>
                                ) : null}
                            </div>

                            {/* Navigation Arrows - Minimalist */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={prevImage}
                                        className="absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 backdrop-blur-2xl border border-white/10 text-white rounded-full flex items-center justify-center hover:bg-[#3B82F6] transition-all opacity-0 group-hover:opacity-100 shadow-xl"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button
                                        onClick={nextImage}
                                        className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 backdrop-blur-2xl border border-white/10 text-white rounded-full flex items-center justify-center hover:bg-[#3B82F6] transition-all opacity-0 group-hover:opacity-100 shadow-xl"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                </>
                            )}
                        </motion.div>

                        {/* Thumbnails - Premium Grid */}
                        {images.length > 1 && (
                            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                                {images.map((img: string, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden transition-all duration-500 border-2 ${selectedImage === idx
                                            ? 'border-[#3B82F6]'
                                            : 'border-[#262A30] opacity-40 hover:opacity-100'
                                            }`}
                                    >
                                        <img
                                            src={img}
                                            alt={`${product.name} - ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info - Modern Layout */}
                    <div className="flex flex-col pt-4">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-[0.4em] text-[#3B82F6] mb-2 lg:mb-3 block border-l-2 border-[#262A30] pl-3">
                                {product.category || "Accessories"} Masterpiece
                            </span>
                            <h1 className="text-3xl lg:text-4xl font-black text-[#F5F7FA] mb-3 lg:mb-4 leading-tight tracking-tighter uppercase font-heading">
                                {product.name}
                            </h1>

                            <div className="flex items-center gap-3 lg:gap-4 mb-5 lg:mb-6">
                                <div className="flex text-[#3B82F6] gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={10} fill={i < 4 ? "currentColor" : "none"} strokeWidth={1} />
                                    ))}
                                </div>
                                <span className="text-[7px] lg:text-[8px] font-black uppercase tracking-widest text-[#9AA0A6] border-b border-[#262A30] pb-0.5">124 Elite Reviews</span>
                            </div>

                            <div className="flex items-baseline gap-3 lg:gap-4 mb-4 lg:mb-5">
                                {currentDiscountPrice ? (
                                    <>
                                        <span className="text-3xl lg:text-4xl font-black text-[#F5F7FA] tracking-tighter">
                                            {country.symbol}{currentDiscountPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                                        </span>
                                        <span className="text-lg lg:text-xl text-[#52525B] line-through font-bold tracking-widest uppercase">
                                            {country.symbol}{currentPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-3xl lg:text-4xl font-black text-[#F5F7FA] tracking-tighter">
                                        {country.symbol}{currentPrice.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}
                                    </span>
                                )}
                            </div>

                            <p className="text-[#9AA0A6] mb-6 leading-relaxed font-medium text-sm max-w-lg">
                                {product.description}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                                <div className="flex gap-4 items-start p-4 bg-[#111214] rounded-2xl border border-[#262A30]">
                                    <Truck className="text-[#3B82F6] flex-shrink-0" size={20} strokeWidth={1} />
                                    <div>
                                        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F5F7FA] mb-1">Priority Delivery</div>
                                        <div className="text-[8px] font-bold text-[#9AA0A6] uppercase tracking-widest">Global Express Shipping</div>
                                    </div>
                                </div>
                                <div className="flex gap-4 items-start p-4 bg-[#111214] rounded-2xl border border-[#262A30]">
                                    <ShieldCheck className="text-[#3B82F6] flex-shrink-0" size={20} strokeWidth={1} />
                                    <div>
                                        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F5F7FA] mb-1">Elite Assurance</div>
                                        <div className="text-[8px] font-bold text-[#9AA0A6] uppercase tracking-widest">Official Coverage Plan</div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center bg-[#0A0A0B] border border-[#262A30] rounded-full h-10 lg:h-12 w-28 lg:w-32 px-2 lg:px-3 shadow-sm">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center hover:bg-[#3B82F6] hover:text-white rounded-full transition-all text-[#F5F7FA]"
                                        >
                                            <Minus size={12} />
                                        </button>
                                        <span className="flex-1 text-center font-black text-sm lg:text-base text-[#F5F7FA]">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center hover:bg-[#3B82F6] hover:text-white rounded-full transition-all text-[#F5F7FA]"
                                        >
                                            <Plus size={12} />
                                        </button>
                                    </div>
                                    <button className="w-10 h-10 lg:w-12 lg:h-12 bg-[#0A0A0B] border border-[#262A30] text-[#F5F7FA] flex items-center justify-center rounded-full hover:bg-[#3B82F6] hover:text-white transition-all shadow-xl active:scale-95 group">
                                        <Heart size={16} className="group-hover:fill-current" strokeWidth={1.5} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-8 lg:pb-16">
                                    <button
                                        onClick={handleAddToCart}
                                        className="h-12 lg:h-14 bg-transparent border border-[#262A30] text-[#F5F7FA] text-[8px] lg:text-[9px] font-black tracking-[0.4em] uppercase hover:bg-[#111214] hover:text-white hover:border-[#F5F7FA] transition-all rounded-full"
                                    >
                                        Acquire Access
                                    </button>
                                    <button
                                        onClick={handleBuyNow}
                                        className="h-12 lg:h-14 bg-[#3B82F6] text-white text-[8px] lg:text-[9px] font-black tracking-[0.4em] uppercase hover:bg-[#22D3EE] transition-all shadow-xl shadow-blue-900/20 rounded-full"
                                    >
                                        Instant Delivery
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}
