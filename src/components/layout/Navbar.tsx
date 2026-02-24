import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { ShoppingBag, User, Search, Menu, X, ChevronRight } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/useAuthStore";
import { auth } from "@/firebase/config";
import { useCountry, COUNTRIES } from "@/context/CountryContext";
import type { CountryCode } from "@/context/CountryContext";
import { Globe } from "lucide-react";
import { brandService } from "@/lib/brandService";
import type { Brand } from "@/types/brand";
import { brands as mockBrands } from "@/data/brands";

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeMenu, setActiveMenu] = useState("brands");
    const [mounted, setMounted] = useState(false);
    const [brands, setBrands] = useState<Brand[]>([]);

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
                console.error("Error fetching brands:", error);
                setBrands(mockBrands);
            }
        };
        fetchBrands();
    }, []);


    // Fix hydration mismatch - wait until mounted
    useEffect(() => {
        const timer = setTimeout(() => {
            setMounted(true);
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    const cartItemCount = useCartStore((state) => state.totalItems());
    const { openCart } = useUIStore();
    const navigate = useNavigate();
    const { user, profile, setUser } = useAuthStore();
    const { country, setCountry } = useCountry();

    const logout = async () => {
        try {
            await auth.signOut();
            setUser(null);
            navigate("/");
            window.location.reload();
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
            setIsSearchOpen(false);
            setSearchQuery("");
        }
    };

    const handleNavigation = (path: string) => {
        setIsMobileMenuOpen(false);
        navigate(path);
    };

    // STRICT MONOCHROME THEME SETTINGS
    const textColorClass = "text-[#F5F7FA]";
    const hoverColorClass = "hover:text-[#9AA0A6]";
    const bgClass = "bg-[#0A0A0B]/40 backdrop-blur-md shadow-sm";
    const borderClass = "border-[#262A30]";


    return (
        <>
            <header className={`fixed top-0 z-50 w-full transition-all duration-300 border-b ${bgClass} ${borderClass}`}>
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    {/* Menu Button - Global (Left) */}
                    <button
                        className={`flex items-center gap-2 ${textColorClass} ${hoverColorClass} transition-colors group`}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        <Menu size={18} strokeWidth={1} />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] hidden md:block">Menu</span>
                    </button>

                    {/* Logo - Center */}
                    <Link to="/" className={`absolute left-1/2 -translate-x-1/2 flex items-center group ${textColorClass}`}>
                        <div className="relative w-14 h-14 transition-transform group-hover:scale-105">
                            <img
                                src="/assets/logo/logo1.png"
                                alt="TXAA Logo"
                                className="w-full h-full object-contain drop-shadow-sm transition-all duration-300"
                            />
                        </div>
                    </Link>

                    {/* Desktop Nav - Right part & Icons */}
                    <div className={`flex items-center gap-6 ${textColorClass}`}>
                        <div className="flex items-center gap-4">
                            {/* Country Switcher */}
                            <div className="relative group hidden sm:block">
                                <button className="flex items-center gap-2 px-3 py-1.5 bg-[#111214] border border-[#262A30] hover:border-[#F5F7FA]/30 transition-all group/btn rounded-sm">
                                    <Globe size={14} className="text-[#9AA0A6] group-hover/btn:text-[#F5F7FA] transition-colors" />
                                    <span className="text-xs">{country.flag}</span>
                                    <span className="text-[9px] font-bold tracking-widest text-[#9AA0A6] group-hover/btn:text-[#F5F7FA] transition-colors uppercase">{country.code}</span>
                                </button>

                                <div className="absolute right-0 mt-4 w-56 bg-[#16181D]/95 backdrop-blur-2xl border border-[#262A30] shadow-[0_20px_50px_rgba(0,0,0,0.5)] py-3 z-[60] opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 rounded-2xl overflow-hidden">
                                    <div className="px-4 py-2 border-b border-[#262A30] mb-2">
                                        <span className="text-[9px] font-bold text-[#52525B] uppercase tracking-[0.2em]">Select Region</span>
                                    </div>
                                    {(Object.keys(COUNTRIES) as CountryCode[]).map((code) => {
                                        const c = COUNTRIES[code];
                                        return (
                                            <button
                                                key={code}
                                                onClick={() => setCountry(code)}
                                                className={`w-full flex items-center justify-between px-5 py-3 hover:bg-[#111214] transition-all text-left group/item ${country.code === code ? 'bg-[#111214]' : ''}`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <span className="text-xl filter grayscale group-hover/item:grayscale-0 transition-all">{c.flag}</span>
                                                    <div>
                                                        <p className="text-xs font-bold text-[#F5F7FA] tracking-widest uppercase">{c.name}</p>
                                                        <p className="text-[8px] text-[#9AA0A6] font-bold uppercase tracking-widest">{c.currency}</p>
                                                    </div>
                                                </div>
                                                {country.code === code && <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.5)]" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Search */}
                            <button
                                onClick={() => setIsSearchOpen(!isSearchOpen)}
                                className={`${hoverColorClass} transition-colors`}
                            >
                                <Search size={18} strokeWidth={1} />
                            </button>

                            {/* Account */}
                            <div className="relative hidden md:block">
                                {user ? (
                                    <div className="relative">
                                        <button
                                            onClick={() => setIsAccountOpen(!isAccountOpen)}
                                            className={`${hoverColorClass} transition-colors flex items-center gap-2`}
                                        >
                                            <span className={`w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center text-xs font-semibold`}>
                                                {user.displayName ? user.displayName.charAt(0).toUpperCase() : "U"}
                                            </span>
                                        </button>

                                        <AnimatePresence>
                                            {isAccountOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 10 }}
                                                    className="absolute right-0 mt-4 w-56 bg-[#16181D] border border-[#262A30] shadow-xl py-2 z-50 text-[#F5F7FA]"
                                                >
                                                    <div className="px-6 py-4 border-b border-[#262A30]">
                                                        <p className="text-sm font-semibold">{user.displayName}</p>
                                                        <p className="text-xs text-[#9AA0A6] truncate mt-1">{user.email}</p>
                                                    </div>
                                                    {profile?.role === 'admin' && (
                                                        <Link
                                                            to="/admin"
                                                            className="block w-full text-left px-6 py-3 hover:bg-[#111214] transition-colors text-sm"
                                                            onClick={() => setIsAccountOpen(false)}
                                                        >
                                                            Admin Dashboard
                                                        </Link>
                                                    )}
                                                    <button
                                                        onClick={logout}
                                                        className="w-full text-left px-6 py-3 hover:bg-[#111214] transition-colors text-sm"
                                                    >
                                                        Logout
                                                    </button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ) : (
                                    <Link
                                        to="/login"
                                        className={`${hoverColorClass} transition-colors`}
                                    >
                                        <User size={18} strokeWidth={1} />
                                    </Link>
                                )}
                            </div>

                            {/* Cart */}
                            <button
                                onClick={openCart}
                                className={`relative ${hoverColorClass} transition-colors`}
                            >
                                <ShoppingBag size={18} strokeWidth={1} />
                                {mounted && cartItemCount > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-[#3B82F6] text-white text-[8px] font-bold rounded-full flex items-center justify-center shadow-md">
                                        {cartItemCount}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Search Bar Overlay - Dark background for contrast */}
                <AnimatePresence>
                    {isSearchOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-[#0A0A0B] border-b border-[#262A30] absolute top-full w-full z-40 overflow-hidden text-[#F5F7FA]"
                        >
                            <form onSubmit={handleSearch} className="container mx-auto px-6 py-8">
                                <div className="flex items-center gap-4 border-b border-[#262A30] pb-4 max-w-4xl mx-auto">
                                    <Search size={24} className="text-[#F5F7FA]" strokeWidth={1.5} />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="SEARCH PRODUCTS..."
                                        className="flex-1 bg-transparent text-[#F5F7FA] text-2xl font-light outline-none placeholder-[#52525B] uppercase tracking-wider"
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setIsSearchOpen(false)}
                                        className="text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors"
                                    >
                                        <X size={24} strokeWidth={1.5} />
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

            </header>

            {/* Global Full Screen Menu Drawer - Independent of Header Stacking Context */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[9999] bg-[#0A0A0B]/80 backdrop-blur-md flex justify-start"
                        onClick={() => setIsMobileMenuOpen(false)}
                    >
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="bg-[#0A0A0B] h-screen w-full md:w-[85vw] max-w-7xl shadow-2xl overflow-hidden flex flex-col md:flex-row shadow-black/50"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Left Panel - Navigation Links */}
                            <div className="w-full md:w-1/3 bg-[#0A0A0B] p-6 md:p-10 flex flex-col justify-between border-r border-[#262A30] overflow-y-auto">
                                <div>
                                    <div className="flex justify-between items-center mb-10">
                                        <div className="flex flex-col">
                                            <span className="text-lg font-bold tracking-[0.2em] uppercase font-heading text-[#F5F7FA]">
                                                FIAM
                                            </span>
                                            <span className="text-[8px] text-[#52525B] font-bold uppercase tracking-widest mt-1">Control Center</span>
                                        </div>
                                        <button
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="p-2 hover:bg-[#111214] rounded-sm transition-colors md:hidden text-[#F5F7FA]"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    <nav className="space-y-4">
                                        {[
                                            { name: "Brands", id: "brands", href: "/#brands" },
                                            { name: "Shop", id: "shop", href: "/shop" },
                                            { name: "Services", id: "services", href: "/contact" },
                                            { name: "Experience", id: "experience", href: "/about" },
                                        ].map((item) => (
                                            <div
                                                key={item.name}
                                                className="group"
                                                onMouseEnter={() => setActiveMenu(item.id)}
                                            >
                                                <button
                                                    onClick={() => handleNavigation(item.href)}
                                                    className={`hidden md:flex w-full items-center justify-between py-3 px-6 text-sm font-bold uppercase tracking-[0.2em] transition-all text-left border-b border-[#262A30] ${activeMenu === item.id
                                                        ? "text-[#3B82F6] bg-[#111214] pl-8"
                                                        : "text-[#F5F7FA] hover:text-[#3B82F6] hover:bg-[#111214] hover:pl-8"
                                                        }`}
                                                >
                                                    {item.name}
                                                    <ChevronRight
                                                        size={14}
                                                        className={`transition-opacity ${activeMenu === item.id ? "opacity-100" : "opacity-0"}`}
                                                    />
                                                </button>

                                                {/* Mobile version - direct link */}
                                                <button
                                                    onClick={() => handleNavigation(item.href)}
                                                    className={`md:hidden w-full flex items-center justify-between py-4 px-6 text-sm font-bold uppercase tracking-[0.2em] transition-all text-left border-b border-[#262A30] ${activeMenu === item.id
                                                        ? "text-[#3B82F6] bg-[#111214] pl-8"
                                                        : "text-[#F5F7FA]"
                                                        }`}
                                                >
                                                    {item.name}
                                                    <ChevronRight size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </nav>
                                </div>

                                <div className="mt-12 space-y-4">
                                    <button onClick={() => handleNavigation('/login')} className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-[#F5F7FA] hover:text-[#9AA0A6] transition-colors">
                                        <User size={18} /> Account
                                    </button>
                                    <div className="text-[10px] text-[#52525B] max-w-xs leading-relaxed font-bold uppercase tracking-[0.2em]">
                                        © 2026 Upst4ck Automotive. <br />Engineered by excellence.
                                    </div>
                                </div>
                            </div>

                            {/* Right Panel - Dynamic Content (Desktop Only) */}
                            <div className="hidden md:flex w-2/3 bg-[#111214] p-12 flex-col relative overflow-y-auto">
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="absolute top-6 right-6 p-2 hover:bg-[#16181D] rounded-sm transition-colors z-10 text-[#F5F7FA]"
                                >
                                    <X size={18} />
                                </button>

                                <div className="h-full">
                                    <AnimatePresence mode="wait">
                                        {activeMenu === "brands" && (
                                            <motion.div
                                                key="brands"
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -5 }}
                                                className="h-full"
                                            >
                                                <h3 className="text-xl font-bold uppercase tracking-widest text-[#F5F7FA] mb-8">Select your brand</h3>
                                                <div className="grid grid-cols-2 gap-4">
                                                    {brands.map((brand) => (
                                                        <button
                                                            key={brand.id}
                                                            onClick={() => handleNavigation(`/brand/${brand.slug}`)}
                                                            className="group block relative aspect-[16/9] bg-[#16181D] overflow-hidden shadow-sm hover:shadow-md transition-all border border-[#262A30] w-full text-left"
                                                        >
                                                            <div className="absolute inset-0 bg-[#0A0A0B] flex items-center justify-center p-4">
                                                                <img
                                                                    src={brand.logo}
                                                                    alt={brand.name}
                                                                    className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                                                    onError={(e) => {
                                                                        (e.target as HTMLImageElement).src = `https://placehold.co/400x225/111/FFF?text=${brand.name}`;
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent w-full">
                                                                <span className="text-white text-xs font-bold uppercase tracking-widest group-hover:pl-1 transition-all">
                                                                    {brand.name}
                                                                </span>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}

                                        {activeMenu === "shop" && (
                                            <motion.div
                                                key="shop"
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -5 }}
                                                className="h-full flex flex-col justify-center items-center text-center"
                                            >
                                                <ShoppingBag size={48} strokeWidth={1} className="mb-4 text-gray-300" />
                                                <h3 className="text-xl font-bold uppercase tracking-widest text-[#F5F7FA] mb-3">The FIAM Collection</h3>
                                                <p className="text-gray-500 text-[10px] max-w-xs mb-6 font-bold uppercase tracking-widest leading-relaxed">Explore our exclusive range of premium automotive accessories.</p>
                                                <button
                                                    onClick={() => handleNavigation('/shop')}
                                                    className="btn-premium"
                                                >
                                                    Start Shopping
                                                </button>
                                            </motion.div>
                                        )}

                                        {activeMenu === "services" && (
                                            <motion.div
                                                key="services"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="h-full flex flex-col justify-center items-start max-w-xl"
                                            >
                                                <h3 className="text-4xl font-light text-[#F5F7FA] mb-8">Concierge Services</h3>
                                                <div className="space-y-8 w-full">
                                                    <div className="flex items-start gap-4 p-6 bg-[#16181D] border border-[#262A30]">
                                                        <div className="text-xs font-bold uppercase tracking-widest text-[#9AA0A6] mt-1">Contact</div>
                                                        <div>
                                                            <p className="text-xl font-medium mb-1 text-[#F5F7FA]">+91 98765 43210</p>
                                                            <p className="text-[#9AA0A6]">Available Mon-Fri, 9am - 6pm</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-4 p-6 bg-[#16181D] border border-[#262A30]">
                                                        <div className="text-xs font-bold uppercase tracking-widest text-[#9AA0A6] mt-1">Email</div>
                                                        <div>
                                                            <p className="text-xl font-medium mb-1 text-[#F5F7FA]">concierge@upst4ck.com</p>
                                                            <p className="text-[#9AA0A6]">24/7 Priority Support</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                        {activeMenu === "experience" && (
                                            <motion.div
                                                key="experience"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="h-full flex flex-col justify-center items-center text-center"
                                            >
                                                <span className="text-lg font-medium text-[#9AA0A6]">Experience features coming soon</span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
