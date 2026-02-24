
import { useState, useEffect } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Save, Loader2, CreditCard, Banknote, AlertTriangle, ArrowLeft } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

export default function AdminSettings() {
    const navigate = useNavigate();
    const { profile } = useAuthStore();
    const { settings, loading, fetchSettings, updateSettings } = useSettingsStore();
    const [saving, setSaving] = useState(false);
    const [razorpayEnabled, setRazorpayEnabled] = useState(true);
    const [codEnabled, setCodEnabled] = useState(true);

    useEffect(() => {
        // Only admin can access this page
        if (profile && profile.role !== 'admin' && profile.role !== 'superadmin') {
            toast.error("Access denied. Admin only.");
            navigate("/admin");
        }
    }, [profile, navigate]);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    useEffect(() => {
        if (settings) {
            setRazorpayEnabled(settings.razorpayEnabled);
            setCodEnabled(settings.codEnabled);
        }
    }, [settings]);

    const handleSave = async () => {
        // At least one payment method must be enabled
        if (!razorpayEnabled && !codEnabled) {
            toast.error("At least one payment method must be enabled");
            return;
        }

        setSaving(true);
        try {
            await updateSettings({
                razorpayEnabled,
                codEnabled
            });
            toast.success("Settings saved successfully!");
        } catch (error) {
            console.error("Error saving settings:", error);
            toast.error("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="animate-spin text-black" size={48} />
                </div>
            </AdminLayout>
        );
    }

    if (profile?.role !== 'admin' && profile?.role !== 'superadmin') {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <AlertTriangle className="text-red-500 mb-6" size={64} strokeWidth={1} />
                    <h2 className="text-4xl font-black text-black mb-4 uppercase tracking-tighter">Access Denied</h2>
                    <p className="text-gray-500 font-medium">This command center is reserved for authorized personnel only.</p>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white text-black pb-24">
                <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-gray-100 pb-8">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <button onClick={() => navigate("/admin")} className="text-gray-400 hover:text-black transition-colors">
                                <ArrowLeft size={20} />
                            </button>
                            <span className="text-xs font-bold tracking-[0.2em] uppercase text-gray-400">
                                Parameters
                            </span>
                        </div>
                        <h1 className="text-5xl font-bold tracking-tighter text-black font-heading uppercase">Global Settings</h1>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* Payment Settings */}
                    <div className="lg:col-span-2 space-y-12">
                        <section>
                            <h2 className="text-lg font-black text-black uppercase tracking-widest mb-8 flex items-center gap-4">
                                <CreditCard size={20} strokeWidth={2} />
                                Transaction Infrastructure
                            </h2>

                            <div className="space-y-6">
                                {/* Razorpay Toggle */}
                                <div className={`flex items-center justify-between p-8 border transition-all duration-500 ${razorpayEnabled ? 'border-black bg-black text-white' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                                    <div className="flex items-center gap-6">
                                        <div className={`p-4 rounded-full ${razorpayEnabled ? 'bg-white/10' : 'bg-gray-200'}`}>
                                            <CreditCard size={24} strokeWidth={1.5} />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black uppercase tracking-widest mb-1">Razorpay Gateway</p>
                                            <p className={`text-[10px] font-bold uppercase tracking-widest ${razorpayEnabled ? 'text-gray-400' : 'text-gray-300'}`}>UPI, Credit/Debit, Net Banking</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={razorpayEnabled}
                                            onChange={(e) => setRazorpayEnabled(e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className={`w-12 h-6 rounded-full peer transition-all duration-300 ${razorpayEnabled ? 'bg-white/20' : 'bg-gray-200'} after:content-[''] after:absolute after:top-1 after:start-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-6`}></div>
                                    </label>
                                </div>

                                {/* COD Toggle */}
                                <div className={`flex items-center justify-between p-8 border transition-all duration-500 ${codEnabled ? 'border-black bg-black text-white' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                                    <div className="flex items-center gap-6">
                                        <div className={`p-4 rounded-full ${codEnabled ? 'bg-white/10' : 'bg-gray-200'}`}>
                                            <Banknote size={24} strokeWidth={1.5} />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black uppercase tracking-widest mb-1">Cash on Delivery</p>
                                            <p className={`text-[10px] font-bold uppercase tracking-widest ${codEnabled ? 'text-gray-400' : 'text-gray-300'}`}>Physical Settlement on Arrival</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={codEnabled}
                                            onChange={(e) => setCodEnabled(e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className={`w-12 h-6 rounded-full peer transition-all duration-300 ${codEnabled ? 'bg-white/20' : 'bg-gray-200'} after:content-[''] after:absolute after:top-1 after:start-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-6`}></div>
                                    </label>
                                </div>
                            </div>

                            {!razorpayEnabled && !codEnabled && (
                                <div className="mt-8 p-6 bg-red-50 border border-red-100 flex items-center gap-4 text-red-600">
                                    <AlertTriangle size={20} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Critical: At least one settlement protocol must be active</span>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Action Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-32 space-y-8">
                            <div className="p-8 bg-gray-50 border border-gray-100">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Archive Changes</h3>
                                <p className="text-gray-500 text-xs leading-relaxed mb-8 font-medium">
                                    Updating these parameters will immediately alter the transaction experience for all clients across the platform.
                                </p>
                                <button
                                    onClick={handleSave}
                                    disabled={saving || (!razorpayEnabled && !codEnabled)}
                                    className="w-full py-5 bg-black hover:bg-gray-800 text-white text-[10px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 disabled:opacity-20"
                                >
                                    {saving ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <>
                                            <Save size={18} strokeWidth={1.5} />
                                            Update Protocol
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
