import { Link } from "react-router-dom";
import { Instagram, Facebook, Twitter } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-transparent border-t border-[#262A30] py-6">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    {/* Brand */}
                    <div className="flex items-center gap-2">
                        <img
                            src="/assets/logo/logo1.png"
                            alt="TXAA Logo"
                            className="w-8 h-8 object-contain"
                        />
                        <span className="text-sm font-bold tracking-[0.2em] text-[#F5F7FA] uppercase">
                            FIAM
                        </span>
                    </div>

                    {/* Quick Links */}
                    <div className="flex flex-wrap justify-center gap-5 text-[9px] font-bold uppercase tracking-widest opacity-60">
                        <Link to="/shop" className="text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors">Shop</Link>
                        <Link to="/about" className="text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors">About</Link>
                        <Link to="/contact" className="text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors">Contact</Link>
                        <Link to="/privacy" className="text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors">Privacy</Link>
                        <Link to="/terms" className="text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors">Terms</Link>
                    </div>

                    {/* Social Icons */}
                    <div className="flex gap-2">
                        {[Instagram, Facebook, Twitter].map((Icon, i) => (
                            <a key={i} href="#" className="w-6 h-6 border border-[#262A30] flex items-center justify-center text-[#9AA0A6] hover:bg-[#3B82F6] hover:text-white hover:border-[#3B82F6] transition-all duration-300 rounded-sm">
                                <Icon size={12} strokeWidth={1} />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Copyright */}
                <div className="text-center mt-4 pt-4 border-t border-[#262A30]">
                    <p className="text-[#52525B] text-[8px] font-bold uppercase tracking-[0.2em]">
                        © {new Date().getFullYear()} TXAA Tirur. Developed by Upst4ck.
                    </p>
                </div>
            </div>
        </footer>
    );
}
