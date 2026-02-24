import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { brandService } from "@/lib/brandService";
import type { Brand } from "@/types/brand";
import { brands as mockBrands } from "../../data/brands";
import "./BrandCard.css";

export default function BrandSection() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBrands = async () => {
            try {
                const liveBrands = await brandService.getBrands();
                if (liveBrands && liveBrands.length > 0) {
                    setBrands(liveBrands);
                } else {
                    setBrands(mockBrands);
                }
            } catch (error) {
                console.error("Error fetching live brands:", error);
                setBrands(mockBrands);
            } finally {
                setLoading(false);
            }
        };

        fetchBrands();
    }, []);

    if (loading) {
        return (
            <div className="py-32 flex justify-center items-center">
                <Loader2 className="animate-spin text-zinc-300" size={40} />
            </div>
        );
    }

    return (
        <section className="py-24 overflow-visible">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                    <div>
                        <span className="text-xs font-bold tracking-[0.3em] uppercase text-gray-500 mb-2 block text-center md:text-left">Elevate Your Ride</span>
                        <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white text-center md:text-left">
                            OUR <span className="text-gray-800">BRANDS</span>
                        </h2>
                    </div>
                    <Link
                        to="/shop"
                        className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-white hover:text-gray-400 transition-colors mx-auto md:mx-0"
                    >
                        Explore All Categories
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="brand-card-container">
                    {brands.map((brand, index) => (
                        <motion.div
                            key={brand.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            viewport={{ once: true }}
                        >
                            <Link to={`/brand/${brand.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#111214] border border-white/5 hover:border-white/20 transition-all">
                                <img
                                    src={brand.cardImage || brand.hero.images[0]}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                    alt={brand.name}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-8 flex flex-col justify-end items-center text-center">
                                    <div className="h-16 w-16 mb-4 filter brightness-0 invert group-hover:scale-110 transition-transform duration-500">
                                        <img src={brand.logo} alt={brand.name} className="w-full h-full object-contain" />
                                    </div>
                                    <h3 className="text-xl font-black uppercase tracking-widest text-white">{brand.name}</h3>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
