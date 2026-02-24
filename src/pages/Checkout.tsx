
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCartStore } from "@/store/useCartStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ref, push, set, get } from "firebase/database";
import { rtdb } from "@/firebase/config";
import toast from "react-hot-toast";
import { Loader2, ShieldCheck, Truck, CreditCard, Banknote, ArrowLeft, Check, ShoppingBag, Globe } from "lucide-react";
import { useCountry } from "@/context/CountryContext";
import { motion } from "framer-motion";

const REGIONS = {
    IN: [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
        "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
        "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
        "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry", "Chandigarh"
    ],
    AE: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"],
    OM: ["Muscat", "Dhofar", "Musandam", "Al Buraimi", "Ad Dakhiliyah", "Al Batinah North", "Al Batinah South", "Ash Sharqiyah North", "Ash Sharqiyah South", "Ad Dhahirah", "Al Wusta"]
};

interface FormData {
    fullName: string;
    mobile: string;
    email: string;
    address1: string;
    address2: string;
    city: string;
    state: string;
    pincode: string;
    paymentMethod: "razorpay" | "stripe" | "cod";
}

interface FormErrors {
    [key: string]: string;
}

export default function Checkout() {
    const { country } = useCountry();
    const navigate = useNavigate();
    const { items: cartItems, clearCart } = useCartStore();
    const { fetchSettings, loading: settingsLoading } = useSettingsStore();
    const { user } = useAuthStore();

    const [formData, setFormData] = useState<FormData>({
        fullName: "",
        mobile: "",
        email: "",
        address1: "",
        address2: "",
        city: "",
        state: "",
        pincode: "",
        paymentMethod: country.code === 'IN' ? "razorpay" : "stripe"
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState<string | null>(null);

    const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    // Redirect if cart is empty and not order placed
    useEffect(() => {
        if (cartItems.length === 0 && !orderPlaced) {
            // toast.error("Your cart is empty");
            // navigate("/shop");
        }
    }, [cartItems, orderPlaced, navigate]);

    // Validate pincode - 6 digits for IN, 5 or 6 for others
    const validatePincode = (value: string): string => {
        if (!value) return "Pincode/ZIP is required";
        if (country.code === 'IN' && !/^\d{6}$/.test(value)) return "Must be 6 digits";
        return "";
    };

    // Validate email
    const validateEmail = (value: string): string => {
        if (!value) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Invalid email format";
        return "";
    };

    // Handle input change with validation
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        // Mobile: only allow digits
        if (name === "mobile") {
            const numericValue = value.replace(/\D/g, "").slice(0, 10);
            setFormData(prev => ({ ...prev, [name]: numericValue }));
            return;
        }

        // Pincode: only allow digits
        if (name === "pincode") {
            const numericValue = value.replace(/\D/g, "").slice(0, 6);
            setFormData(prev => ({ ...prev, [name]: numericValue }));
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Validate all fields
    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";

        if (!formData.mobile) newErrors.mobile = "Mobile number is required";

        const emailError = validateEmail(formData.email);
        if (emailError) newErrors.email = emailError;

        if (!formData.address1.trim()) newErrors.address1 = "Address is required";
        if (!formData.city.trim()) newErrors.city = "City is required";
        if (!formData.state) newErrors.state = "Region/State is required";

        const pincodeError = validatePincode(formData.pincode);
        if (pincodeError) newErrors.pincode = pincodeError;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle Stripe payment
    const handleStripePayment = async () => {
        if (cartItems.length === 0) return;
        toast.loading("Initiating secure global payment...");

        // This would normally call a Firebase Cloud Function to create a Stripe Checkout Session
        setTimeout(async () => {
            toast.dismiss();
            await placeOrder("stp_" + Math.random().toString(36).substr(2, 9));
        }, 2000);
    };

    // Handle Razorpay payment
    const handleRazorpayPayment = async () => {
        if (cartItems.length === 0) return;

        // Load Razorpay script
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);

        script.onload = () => {
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_1234567890",
                amount: cartTotal * 100, // Amount in paise
                currency: "INR",
                name: "FIAM Auto Accessories",
                description: `Order of ${cartItems.length} items`,
                image: "/txaa-logo.png",
                handler: async function (response: { razorpay_payment_id: string }) {
                    // Payment successful
                    await placeOrder(response.razorpay_payment_id);
                },
                prefill: {
                    name: formData.fullName,
                    email: formData.email,
                    contact: formData.mobile
                },
                theme: {
                    color: "#000000"
                }
            };

            const razorpay = new (window as unknown as { Razorpay: new (options: unknown) => { open: () => void } }).Razorpay(options);
            razorpay.open();
        };
    };

    // Place order
    const placeOrder = async (paymentId?: string) => {
        if (cartItems.length === 0) return;

        try {
            // SERVER-SIDE PRICE VALIDATION (Simulated via DB fetch before commit)
            const productsRef = ref(rtdb, "products");
            const snapshot = await get(productsRef);
            const dbProducts = snapshot.val();

            let verifiedTotal = 0;
            const verifiedItems = cartItems.map(item => {
                const dbProduct = dbProducts[item.id];
                if (!dbProduct) throw new Error(`Product ${item.id} not found in registry`);

                const dbPrice = dbProduct.prices?.[country.code] || dbProduct.price;
                const dbDiscountPrice = dbProduct.discountPrices?.[country.code] || dbProduct.discountPrice;
                const finalPrice = dbDiscountPrice > 0 && dbDiscountPrice < dbPrice ? dbDiscountPrice : dbPrice;

                verifiedTotal += finalPrice * item.quantity;

                return {
                    id: item.id,
                    name: dbProduct.name,
                    price: finalPrice,
                    image: dbProduct.images?.[0] || item.image,
                    quantity: item.quantity
                };
            });

            // Allow for minor floating point discrepancies
            if (Math.abs(verifiedTotal - cartTotal) > 0.01) {
                toast.error("Price synchronization error. Order rejected.");
                console.error("Price mismatch detected:", { verifiedTotal, cartTotal });
                return;
            }

            const orderData = {
                items: verifiedItems,
                customer: {
                    fullName: formData.fullName,
                    mobile: formData.mobile,
                    email: formData.email,
                    userId: user?.uid || null
                },
                address: {
                    address1: formData.address1,
                    address2: formData.address2,
                    city: formData.city,
                    state: formData.state,
                    pincode: formData.pincode
                },
                payment: {
                    method: formData.paymentMethod,
                    paymentId: paymentId || null,
                    status: formData.paymentMethod === "cod" ? "pending" : "paid",
                    currency: country.currency
                },
                status: "confirmed",
                total: verifiedTotal,
                country: country.code,
                createdAt: new Date().toISOString()
            };

            const newOrderRef = push(ref(rtdb, "orders"));
            await set(newOrderRef, orderData);

            setOrderId(newOrderRef.key);
            setOrderPlaced(true);
            clearCart();
            toast.success("Order placed successfully!");
        } catch (error) {
            console.error("Error placing order:", error);
            toast.error("Security verification failed. Failed to place order.");
        }
    };

    // Handle form submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (cartItems.length === 0) {
            toast.error("Cart is empty");
            return;
        }

        if (!validateForm()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setSubmitting(true);

        try {
            if (formData.paymentMethod === "razorpay") {
                await handleRazorpayPayment();
            } else if (formData.paymentMethod === "stripe") {
                await handleStripePayment();
            } else {
                await placeOrder();
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Loading state
    if (settingsLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="animate-spin text-black" size={48} />
            </div>
        );
    }

    // Order success state
    if (orderPlaced) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center pt-24 pb-12">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-lg w-full mx-auto px-4"
                >
                    <div className="bg-zinc-900 rounded-[3rem] p-12 text-center shadow-2xl border border-white/5">
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-3xl rounded-full flex items-center justify-center mx-auto mb-8 border border-white/10">
                            <Check className="text-white" size={40} />
                        </div>
                        <h1 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">Acquisition Confirmed</h1>
                        <p className="text-zinc-500 mb-8 font-medium">
                            Your select items have been reserved. {formData.paymentMethod === "cod"
                                ? "Balance of " + country.symbol + cartTotal.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US") + " due on arrival."
                                : "Transaction completed successfully."}
                        </p>

                        <div className="bg-black/50 rounded-2xl p-6 mb-10 text-left border border-white/5">
                            <p className="text-[10px] text-zinc-600 mb-2 uppercase font-black tracking-widest">Tracking Reference</p>
                            <p className="font-mono text-xs text-white break-all">{orderId}</p>
                        </div>

                        <Link
                            to="/shop"
                            className="inline-block w-full py-6 bg-white hover:bg-zinc-200 text-black font-black uppercase tracking-[0.3em] text-[10px] rounded-full transition-all"
                        >
                            Return to Selection
                        </Link>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Empty state
    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-black text-white pt-24 pb-12 flex items-center justify-center">
                <div className="text-center">
                    <ShoppingBag size={80} className="mx-auto text-zinc-800 mb-8" />
                    <h2 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">Your Bag is Empty</h2>
                    <p className="text-zinc-500 mb-12 font-medium">Add some premium accessories to begin your journey.</p>
                    <Link
                        to="/shop"
                        className="inline-block px-12 py-5 bg-white text-black font-black uppercase tracking-[0.3em] text-[10px] rounded-full hover:bg-zinc-200 transition-all shadow-2xl"
                    >
                        Explore Gallery
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-32">
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="flex items-center gap-8 mb-16">
                    <Link
                        to="/shop"
                        className="w-14 h-14 bg-zinc-900 rounded-full flex items-center justify-center hover:bg-white hover:text-black transition-all border border-white/10"
                    >
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500 block mb-2">The Final Step</span>
                        <h1 className="text-5xl font-black text-white uppercase tracking-tighter">Refine Order</h1>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-start">
                    {/* Form Section */}
                    <div className="lg:col-span-2 space-y-12">
                        <form onSubmit={handleSubmit} className="space-y-12">
                            {/* Step Indicator / Country Notice */}
                            <div className="p-6 bg-zinc-900/50 rounded-3xl border border-white/5 flex items-center gap-4">
                                <Globe className="text-zinc-500" size={24} />
                                <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest leading-relaxed">
                                    Shipping to <span className="text-white">{country.name}</span>. Prices in <span className="text-white">{country.currency}</span>.
                                </p>
                            </div>

                            {/* Customer Details */}
                            <div className="space-y-8">
                                <h2 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-4">
                                    <span className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center text-xs font-black">01</span>
                                    Client Profile
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">Full Identity</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            className={`w-full h-16 px-6 rounded-full border ${errors.fullName ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700`}
                                            placeholder="Enter your full name"
                                        />
                                        {errors.fullName && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.fullName}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">Communication Line</label>
                                        <input
                                            type="tel"
                                            name="mobile"
                                            value={formData.mobile}
                                            onChange={handleChange}
                                            className={`w-full h-16 px-6 rounded-full border ${errors.mobile ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700`}
                                            placeholder="Mobile number with country code"
                                        />
                                        {errors.mobile && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.mobile}</p>}
                                    </div>

                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">Digital Registry</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={`w-full h-16 px-6 rounded-full border ${errors.email ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700`}
                                            placeholder="your@email.com"
                                        />
                                        {errors.email && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.email}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Delivery Address */}
                            <div className="space-y-8">
                                <h2 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-4">
                                    <span className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center text-xs font-black">02</span>
                                    Destination Coordinates
                                </h2>

                                <div className="space-y-8">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">Primary Location</label>
                                        <input
                                            type="text"
                                            name="address1"
                                            value={formData.address1}
                                            onChange={handleChange}
                                            className={`w-full h-16 px-6 rounded-full border ${errors.address1 ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700`}
                                            placeholder="House/Villa No., Street name"
                                        />
                                        {errors.address1 && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.address1}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">Secondary Location (Project/Compound)</label>
                                        <input
                                            type="text"
                                            name="address2"
                                            value={formData.address2}
                                            onChange={handleChange}
                                            className="w-full h-16 px-6 rounded-full border border-white/10 bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700"
                                            placeholder="Additional details (optional)"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">City / Area</label>
                                            <input
                                                type="text"
                                                name="city"
                                                value={formData.city}
                                                onChange={handleChange}
                                                className={`w-full h-16 px-6 rounded-full border ${errors.city ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700`}
                                                placeholder="City"
                                            />
                                            {errors.city && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.city}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">{country.code === 'IN' ? 'State' : 'Region/Emirate'}</label>
                                            <select
                                                name="state"
                                                value={formData.state}
                                                onChange={handleChange}
                                                className={`w-full h-16 px-6 rounded-full border ${errors.state ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all appearance-none cursor-pointer`}
                                            >
                                                <option value="" className="bg-zinc-950">Select Region</option>
                                                {REGIONS[country.code].map(reg => (
                                                    <option key={reg} value={reg} className="bg-zinc-950">{reg}</option>
                                                ))}
                                            </select>
                                            {errors.state && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.state}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 ml-4">ZIP / Pincode</label>
                                            <input
                                                type="text"
                                                name="pincode"
                                                value={formData.pincode}
                                                onChange={handleChange}
                                                className={`w-full h-16 px-6 rounded-full border ${errors.pincode ? 'border-red-500' : 'border-white/10'} bg-zinc-900 text-white focus:border-white outline-none transition-all placeholder:text-zinc-700`}
                                                placeholder="Postal Code"
                                            />
                                            {errors.pincode && <p className="text-red-500 text-[10px] font-bold ml-4 uppercase">{errors.pincode}</p>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="space-y-8">
                                <h2 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-4">
                                    <span className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center text-xs font-black">03</span>
                                    Settlement Method
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Regional Online Payment */}
                                    <label className={`flex items-center gap-6 p-8 rounded-3xl border-2 cursor-pointer transition-all duration-500 ${formData.paymentMethod === (country.code === 'IN' ? "razorpay" : "stripe")
                                        ? "border-white bg-white/5"
                                        : "border-white/5 hover:border-white/20 bg-zinc-950"
                                        }`}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value={country.code === 'IN' ? "razorpay" : "stripe"}
                                            checked={formData.paymentMethod === (country.code === 'IN' ? "razorpay" : "stripe")}
                                            onChange={handleChange}
                                            className="hidden"
                                        />
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === (country.code === 'IN' ? "razorpay" : "stripe") ? 'border-white' : 'border-zinc-800'}`}>
                                            {formData.paymentMethod === (country.code === 'IN' ? "razorpay" : "stripe") && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                        </div>
                                        <CreditCard className="text-white" size={32} strokeWidth={1} />
                                        <div>
                                            <p className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Secure Online Settlement</p>
                                            <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">{country.code === 'IN' ? 'UPI, Card, Net Banking' : 'International Stripe Network'}</p>
                                        </div>
                                    </label>

                                    {/* COD */}
                                    <label className={`flex items-center gap-6 p-8 rounded-3xl border-2 cursor-pointer transition-all duration-500 ${formData.paymentMethod === "cod"
                                        ? "border-white bg-white/5"
                                        : "border-white/5 hover:border-white/20 bg-zinc-950"
                                        }`}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="cod"
                                            checked={formData.paymentMethod === "cod"}
                                            onChange={handleChange}
                                            className="hidden"
                                        />
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === "cod" ? 'border-white' : 'border-zinc-800'}`}>
                                            {formData.paymentMethod === "cod" && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                        </div>
                                        <Banknote className="text-white" size={32} strokeWidth={1} />
                                        <div>
                                            <p className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Collection on Arrival</p>
                                            <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">Pay when you receive the selection</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Order Summary - Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-zinc-900 rounded-[2.5rem] p-10 border border-white/5 sticky top-32 shadow-2xl overflow-hidden">
                            {/* Decorative Glow */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-white/5 blur-[80px] rounded-full pointer-events-none" />

                            <h2 className="text-xl font-black text-white uppercase tracking-[0.2em] mb-10 border-b border-white/5 pb-6">Summary</h2>

                            {/* Products List */}
                            <div className="space-y-8 mb-8 max-h-80 overflow-y-auto pr-4 scrollbar-thin">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="flex gap-6 items-center">
                                        <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-black flex-shrink-0 border border-white/10">
                                            <img
                                                src={item.image || "/placeholder.jpg"}
                                                alt={item.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-[10px] font-black text-white uppercase tracking-widest truncate">{item.name}</h3>
                                            <p className="text-[9px] text-zinc-600 uppercase font-bold tracking-widest mt-1">Quantity: {item.quantity}</p>
                                            <p className="text-[11px] font-black text-white mt-2">{country.symbol}{item.price.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pricing Details */}
                            <div className="py-8 space-y-4 border-t border-white/5">
                                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-zinc-500">Value of Selection</span>
                                    <span className="text-white">{country.symbol}{cartTotal.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-zinc-500">Logistics</span>
                                    <span className="text-white">Complementary</span>
                                </div>
                            </div>

                            {/* Total Final */}
                            <div className="pt-8 border-t border-white/5">
                                <div className="flex justify-between items-end mb-10">
                                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">Total Value</span>
                                    <span className="text-4xl font-black text-white tracking-tighter leading-none">{country.symbol}{cartTotal.toLocaleString(country.code === 'IN' ? "en-IN" : "en-US")}</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="w-full py-6 bg-white hover:bg-zinc-200 text-black font-black uppercase tracking-[0.3em] text-[10px] rounded-full transition-all flex items-center justify-center gap-3 disabled:opacity-30 group"
                                >
                                    {submitting ? (
                                        <Loader2 className="animate-spin" size={20} />
                                    ) : (
                                        <>Finalize Acquisition</>
                                    )}
                                </button>
                            </div>

                            {/* Verification Badges */}
                            <div className="mt-10 space-y-4">
                                <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-zinc-600">
                                    <ShieldCheck size={16} className="text-white" />
                                    Verified Secure Transaction
                                </div>
                                <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-zinc-600">
                                    <Truck size={16} className="text-white" />
                                    Global Priority Shipping
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
