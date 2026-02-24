import { motion, AnimatePresence } from "framer-motion";
import { useCountry } from "@/context/CountryContext";
import { COUNTRIES } from "@/constants/countries";
import type { CountryCode } from "@/constants/countries";
import { MapPin, ChevronRight } from "lucide-react";

export default function CountrySelector() {
    const { isInitialized, setCountry } = useCountry();

    if (isInitialized) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-2xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="w-full max-w-xl bg-black border border-zinc-800 rounded-[2rem] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,1)] relative"
                >
                    {/* Background Glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-white/20 blur-xl opacity-50" />

                    <div className="p-10 md:p-16 text-center">
                        <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-zinc-800 shadow-inner">
                            <MapPin className="text-white w-8 h-8" />
                        </div>

                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 uppercase tracking-[0.2em] font-heading">
                            Select Your Region
                        </h2>
                        <p className="text-zinc-500 mb-12 text-sm md:text-base font-light tracking-wide max-w-xs mx-auto">
                            Experience FIAM tailored to your location with precision pricing and elite support.
                        </p>

                        <div className="grid gap-4">
                            {(Object.keys(COUNTRIES) as CountryCode[]).map((code) => {
                                const c = COUNTRIES[code];
                                return (
                                    <button
                                        key={code}
                                        onClick={() => setCountry(code)}
                                        className="group relative flex items-center justify-between p-6 bg-zinc-900/40 hover:bg-white transition-all duration-500 rounded-2xl border border-zinc-800 hover:border-white text-left overflow-hidden"
                                    >
                                        <div className="flex items-center gap-6 relative z-10">
                                            <span className="text-4xl filter grayscale group-hover:grayscale-0 transition-all duration-500 transform group-hover:scale-110">{c.flag}</span>
                                            <div>
                                                <h3 className="text-base font-bold text-white group-hover:text-black uppercase tracking-[0.15em] transition-colors">{c.name}</h3>
                                                <p className="text-zinc-500 group-hover:text-zinc-600 text-[10px] font-bold uppercase tracking-widest mt-1 transition-colors">{c.currency} • OFFICIAL STORE</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="text-zinc-700 group-hover:text-black transition-all group-hover:translate-x-2 relative z-10" size={20} />

                                        {/* Hover Effect Background */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-white to-zinc-200 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-12 pt-8 border-t border-zinc-900">
                            <p className="text-[9px] text-zinc-600 uppercase tracking-[0.4em] font-black">
                                FIAM AUTOMOTIVE • GLOBAL ACCESS
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
