import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { CATEGORY_TABS } from "@/types/home";
import { useCategoryTabs } from "@/hooks/useHomeContent";

type CategoryTab = typeof CATEGORY_TABS[number] | "All";

export default function CategoryNav() {
    const [activeCategory, setActiveCategory] = useState<CategoryTab>("All");
    const { items } = useCategoryTabs();

    const filteredItems = activeCategory === "All"
        ? items
        : items.filter(item => item.group.toUpperCase() === activeCategory);

    return (
        <section className="py-20 bg-[#0A0A0A] border-t border-white/5 relative">
            <div className="container mx-auto px-6">
                <div className="flex flex-col items-center">
                    <span className="text-[10px] font-black tracking-[0.4em] uppercase text-zinc-600 mb-8 block">
                        Shop By Category
                    </span>

                    {/* Premium Capsule Tabs */}
                    <div className="bg-[#121212] p-2 rounded-full border border-white/5 flex flex-wrap justify-center gap-2 max-w-fit mx-auto lg:flex-nowrap overflow-x-auto no-scrollbar mb-16">
                        <button
                            onClick={() => setActiveCategory("All")}
                            className={`relative px-8 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-500 z-10 whitespace-nowrap ${activeCategory === "All" ? "text-white" : "text-zinc-500 hover:text-white"
                                }`}
                        >
                            {activeCategory === "All" && (
                                <motion.div
                                    layoutId="activeTabIndicator"
                                    className="absolute inset-0 bg-black border border-white/10 rounded-full z-[-1]"
                                    transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}
                                />
                            )}
                            All Assets
                        </button>

                        {CATEGORY_TABS.map((category) => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`relative px-8 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-500 z-10 whitespace-nowrap ${activeCategory === category ? "text-white" : "text-zinc-500 hover:text-white"
                                    }`}
                            >
                                {activeCategory === category && (
                                    <motion.div
                                        layoutId="activeTabIndicator"
                                        className="absolute inset-0 bg-black border border-white/10 rounded-full z-[-1]"
                                        transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}
                                    />
                                )}
                                {category}
                            </button>
                        ))}
                    </div>

                    {/* Items Grid */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeCategory}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.4 }}
                            className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                        >
                            {filteredItems.length === 0 ? (
                                <div className="col-span-full text-center py-16">
                                    <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-[0.3em]">
                                        No items in this category yet
                                    </p>
                                </div>
                            ) : (
                                filteredItems.map((item, idx) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05, duration: 0.5 }}
                                    >
                                        <Link
                                            to={item.link || "/shop"}
                                            className="group block relative overflow-hidden bg-[#111] transition-all duration-500"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                            </div>
                                            <div className="p-5">
                                                <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-600 mb-2 block">
                                                    {item.group}
                                                </span>
                                                <h3 className="text-sm font-black text-white uppercase tracking-wider truncate group-hover:text-zinc-300 transition-colors">
                                                    {item.name}
                                                </h3>
                                            </div>
                                            {/* Bottom accent line */}
                                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-px bg-white/30 group-hover:w-full transition-all duration-700" />
                                        </Link>
                                    </motion.div>
                                ))
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
}
