
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { ref, get, set } from "firebase/database";
import { auth, rtdb } from "@/firebase/config";
import { useAuthStore } from "@/store/useAuthStore";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const setUser = useAuthStore((state) => state.setUser);

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            // Check if user exists in RTDB
            const userRef = ref(rtdb, 'users/' + user.uid);
            const snapshot = await get(userRef);

            if (!snapshot.exists()) {
                // Create new user profile if not exists
                await set(userRef, {
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    photoURL: user.photoURL,
                    role: "user",
                    createdAt: new Date().toISOString(),
                    wishlist: []
                });
            }

            setUser(user);
            toast.success("Welcome back!");
            navigate("/");
        } catch (error: unknown) {
            console.error("Google Login Error:", error);
            toast.error(error instanceof Error ? error.message : "Failed to login with Google");
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            setUser(user);
            toast.success("Welcome back!");
            navigate("/");
        } catch (error: unknown) {
            console.error("Login Error:", error);
            const firebaseError = error as { code?: string; message?: string };
            let message = "Failed to login";
            if (firebaseError.code === "auth/user-not-found") {
                message = "No account found with this email.";
            } else if (firebaseError.code === "auth/wrong-password") {
                message = "Incorrect password.";
            } else if (firebaseError.code === "auth/invalid-email") {
                message = "Invalid email address.";
            } else if (firebaseError.code === "auth/user-disabled") {
                message = "This account has been disabled.";
            } else if (firebaseError.code === "auth/invalid-credential") {
                message = "Invalid email or password.";
            } else if (firebaseError.message) {
                message = firebaseError.message;
            }
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0A0A0B] selection:bg-[#3B82F6] selection:text-white relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 z-0 opacity-20">
                <img src="/images/hero.png" alt="" className="w-full h-full object-cover grayscale" />
                <div className="absolute inset-0 bg-[#0A0A0B]/90"></div>
            </div>

            <div className="w-full max-w-[360px] z-10 p-4 mt-16">
                <div className="bg-[#111214] border border-[#262A30] p-6 md:p-8 rounded-xl shadow-2xl">
                    <div className="text-center mb-8">
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#3B82F6] mb-2 block">Welcome Back</span>
                        <h1 className="text-2xl font-black text-[#F5F7FA] tracking-tight uppercase leading-none mb-1">Member Access</h1>
                        <p className="text-[#9AA0A6] text-[10px] font-bold uppercase tracking-widest opacity-60">Log in to your dashboard</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-4">
                            <div className="group">
                                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#52525B] mb-2 group-focus-within:text-[#3B82F6] transition-colors">Email</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-[#262A30] bg-[#0A0A0B] focus:border-[#3B82F6] focus:outline-none transition-all text-xs font-medium text-[#F5F7FA] placeholder:text-[#52525B]"
                                        placeholder="user@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="group">
                                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#52525B] mb-2 group-focus-within:text-[#3B82F6] transition-colors">Password</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-[#262A30] bg-[#0A0A0B] focus:border-[#3B82F6] focus:outline-none transition-all text-xs font-medium text-[#F5F7FA] placeholder:text-[#52525B]"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center cursor-pointer group">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        className="peer sr-only"
                                    />
                                    <div className="w-4 h-4 border border-[#262A30] rounded-md peer-checked:bg-[#3B82F6] peer-checked:border-[#3B82F6] transition-all"></div>
                                </div>
                                <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-[#52525B] group-hover:text-[#9AA0A6] transition-colors">
                                    Remember
                                </span>
                            </label>

                            <Link to="/forgot-password" className="text-[10px] font-bold uppercase tracking-widest text-[#52525B] hover:text-[#F5F7FA] transition-colors">
                                Forgot?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#F5F7FA] text-black text-xs font-black py-3.5 rounded-lg tracking-[0.2em] uppercase hover:bg-white transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={16} /> : "Sign In"}
                        </button>

                        <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-[#262A30]" />
                            </div>
                            <div className="relative flex justify-center">
                                <span className="bg-[#111214] px-3 text-[9px] text-[#262A30] font-black uppercase tracking-widest">
                                    Or
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={loading}
                            className="w-full bg-[#16181D] text-[#9AA0A6] text-xs font-bold py-3.5 rounded-lg tracking-[0.15em] uppercase border border-[#262A30] hover:bg-[#1C1E24] hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95 group"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    fill="#4285F4"
                                />
                                <path
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    fill="#34A853"
                                />
                                <path
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                    fill="#FBBC05"
                                />
                                <path
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    fill="#EA4335"
                                />
                            </svg>
                            <span className="group-hover:text-white transition-colors">Google</span>
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#52525B]">
                            New Member?{" "}
                            <Link to="/register" className="text-[#3B82F6] hover:text-white transition-colors ml-1 border-b border-transparent hover:border-white pb-0.5">
                                Create Account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
