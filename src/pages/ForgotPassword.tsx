import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/firebase/config";
import toast from "react-hot-toast";
import { Mail, Loader2, ArrowLeft } from "lucide-react";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await sendPasswordResetEmail(auth, email);
            toast.success("Password reset email sent! Check your inbox.");
            setEmail("");
        } catch (error) {
            const err = error as Error & { code?: string };
            toast.error(err.message || "Failed to send reset email");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-[#0A0A0B] selection:bg-[#3B82F6] selection:text-white">
            {/* Left Side - Image */}
            <div className="relative hidden md:block overflow-hidden">
                <img
                    src="/images/hero.png"
                    alt="Reset Password Background"
                    className="absolute inset-0 w-full h-full object-cover scale-110"
                />
                <div className="absolute inset-0 bg-[#0A0A0B]/20 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="text-[#F5F7FA] text-center p-12 bg-[#16181D]/80 backdrop-blur-xl rounded-[3rem] border border-[#262A30] shadow-2xl max-w-md mx-6">
                        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[#3B82F6] mb-6 block">Elite Security</span>
                        <h2 className="text-5xl font-black mb-6 tracking-tighter uppercase leading-[0.9] text-[#F5F7FA]">Vault Recovery</h2>
                        <p className="text-[#9AA0A6] text-sm font-medium leading-relaxed">Secure protocol initiated to restore access to your premium archive.</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex items-center justify-center p-8 bg-[#0A0A0B]">
                <div className="w-full max-w-md space-y-12">
                    <div className="text-left">
                        <Link to="/login" className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-[#9AA0A6] hover:text-[#F5F7FA] transition-colors mb-8 group">
                            <ArrowLeft size={14} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Return To Entry
                        </Link>
                        <h1 className="text-5xl font-black text-[#F5F7FA] tracking-tighter uppercase leading-none mb-4">Recovery</h1>
                        <p className="text-[#9AA0A6] text-[10px] font-black uppercase tracking-[0.3em]">Authorized Protocol Activation</p>
                    </div>

                    <form onSubmit={handleReset} className="space-y-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#9AA0A6] ml-4">Email Protocol</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-14 pr-6 py-5 rounded-full border border-[#262A30] bg-[#111214] focus:bg-[#0A0A0B] focus:border-[#3B82F6]/50 focus:ring-0 transition-all text-sm font-medium text-[#F5F7FA] placeholder:text-[#52525B]"
                                    placeholder="Identification handle..."
                                    required
                                />
                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-[#52525B]" size={18} />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#3B82F6] text-white text-[11px] font-black h-20 rounded-full tracking-[0.4em] uppercase hover:bg-[#22D3EE] transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-900/20 active:scale-95"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : "Initialize Recovery"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
