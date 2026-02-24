import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, rtdb } from "@/firebase/config";
import { ref, set } from "firebase/database";
import { useAuthStore } from "@/store/useAuthStore";
import toast from "react-hot-toast";
import { Mail, Lock, User as UserIcon, Loader2 } from "lucide-react";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const setUser = useAuthStore((state) => state.setUser);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // 1. Create auth user
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Update profile
            await updateProfile(user, { displayName: name });

            // 3. Create Realtime Database Profile
            const userRef = ref(rtdb, 'users/' + user.uid);
            const createProfilePromise = set(userRef, {
                uid: user.uid,
                email: user.email,
                displayName: name,
                role: "user",
                createdAt: new Date().toISOString(),
                wishlist: []
            });

            // Race against a 5-second timeout
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Database write timed out")), 5000)
            );

            try {
                await Promise.race([createProfilePromise, timeoutPromise]);
            } catch (dbError) {
                console.error("Database Error (non-fatal):", dbError);
                // Continue even if DB write fails, so user can at least login
                toast.error("Account created, but profile setup failed. Please contact support.");
            }

            // 4. Update state
            setUser({ ...user, displayName: name }); // Force update display name in store
            toast.success("Account created successfully!");
            navigate("/");
        } catch (error) {
            console.error("Registration Error:", error);
            const err = error as { code?: string; message?: string };
            let message = "Failed to register";
            if (err.code === "auth/email-already-in-use") {
                message = "This email is already in use.";
            } else if (err.code === "auth/weak-password") {
                message = "Password should be at least 6 characters.";
            } else if (err.code === "auth/operation-not-allowed" || err.code === "auth/configuration-not-found") {
                message = "Email/Password login is not enabled in Firebase Console. Please enable it in Authentication > Sign-in method.";
            } else if (err.code === "permission-denied") {
                message = "Database permission denied. Check Firestore rules.";
            } else if (err.message) {
                message = err.message;
            }
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-[#0A0A0B] selection:bg-[#3B82F6] selection:text-white">
            {/* Left Side - Image */}
            <div className="relative hidden md:block order-2 overflow-hidden">
                <img
                    src="/images/hero.png"
                    alt="Register Background"
                    className="absolute inset-0 w-full h-full object-cover scale-110"
                />
                <div className="absolute inset-0 bg-[#0A0A0B]/20 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="text-[#F5F7FA] text-center p-12 bg-[#16181D]/80 backdrop-blur-xl rounded-[3rem] border border-[#262A30] shadow-2xl max-w-md mx-6">
                        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[#3B82F6] mb-6 block">Elite Access</span>
                        <h2 className="text-5xl font-black mb-6 tracking-tighter uppercase leading-[0.9] text-[#F5F7FA]">Join The Archive</h2>
                        <p className="text-[#9AA0A6] text-sm font-medium leading-relaxed">Create your identification profile to track premium acquisitions and curated preferences.</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex items-center justify-center p-8 bg-[#0A0A0B] order-1">
                <div className="w-full max-w-md space-y-12">
                    <div className="text-left">
                        <h1 className="text-5xl font-black text-[#F5F7FA] tracking-tighter uppercase leading-none mb-4">Register</h1>
                        <p className="text-[#9AA0A6] text-[10px] font-black uppercase tracking-[0.3em]">Authorized Registry Initialization</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-8">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-[#9AA0A6] ml-4">Full Identification</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full pl-14 pr-6 py-5 rounded-full border border-[#262A30] bg-[#111214] focus:bg-[#0A0A0B] focus:border-[#3B82F6]/50 focus:ring-0 transition-all text-sm font-medium text-[#F5F7FA] placeholder:text-[#52525B]"
                                        placeholder="Identification name..."
                                        required
                                    />
                                    <UserIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-[#52525B]" size={18} />
                                </div>
                            </div>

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

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-[#9AA0A6] ml-4">Encrypted Key</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-14 pr-6 py-5 rounded-full border border-[#262A30] bg-[#111214] focus:bg-[#0A0A0B] focus:border-[#3B82F6]/50 focus:ring-0 transition-all text-sm font-medium text-[#F5F7FA] placeholder:text-[#52525B]"
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                    />
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-[#52525B]" size={18} />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#3B82F6] text-white text-[11px] font-black h-20 rounded-full tracking-[0.4em] uppercase hover:bg-[#22D3EE] transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-900/20 active:scale-95"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : "Initialize Registry"}
                        </button>
                    </form>

                    <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-[#9AA0A6]">
                        Already Authorized?{" "}
                        <Link to="/login" className="text-[#F5F7FA] border-b border-[#262A30] hover:border-[#F5F7FA] transition-all ml-2">
                            Initialize Entry
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
