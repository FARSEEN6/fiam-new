
export default function About() {
    return (
        <div className="pt-24 min-h-screen bg-[#0A0A0B] text-[#F5F7FA] selection:bg-[#3B82F6] selection:text-white">
            <div className="container mx-auto px-6 py-12">
                <div className="max-w-2xl mx-auto text-center mb-16">
                    <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#3B82F6] mb-4 block">Our Heritage</span>
                    <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight mb-6">Role of Excellence</h1>
                    <div className="h-px w-12 bg-[#262A30] mx-auto mb-6"></div>
                    <p className="text-xs md:text-sm text-[#9AA0A6] leading-relaxed font-medium uppercase tracking-widest opacity-80">
                        At FIAM, we believe that true luxury lies in the details. Our mission is to transform your vehicle into a bespoke masterpiece that reflects your distinct style and personality.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
                    <div className="aspect-[4/5] bg-[#111214] overflow-hidden relative border border-[#262A30] rounded-sm">
                        <img
                            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&auto=format&fit=crop"
                            alt="Luxury Car Interior"
                            className="w-full h-full object-cover grayscale opacity-60"
                        />
                    </div>
                    <div className="space-y-6">
                        <h3 className="text-lg font-bold uppercase tracking-widest">Our Craft</h3>
                        <p className="text-[#9AA0A6] text-xs leading-relaxed font-medium uppercase tracking-widest">
                            Founded in Tirur, Kerala, FIAM has established itself as a premier destination for high-quality automotive accessories. We source only the finest materials and components, ensuring that every product meets our rigorous standards of durability and aesthetics.
                        </p>
                        <p className="text-[#9AA0A6] text-xs leading-relaxed font-medium uppercase tracking-widest">
                            From precision-engineered performance parts to elegant interior enhancements, our curated collection allows you to customize every aspect of your driving experience using state-of-the-art technology and timeless design principles.
                        </p>
                    </div>
                </div>

                <div className="bg-[#111214] p-12 text-center border border-[#262A30] rounded-sm">
                    <h3 className="text-lg font-bold uppercase tracking-widest mb-4">Join the Elite</h3>
                    <p className="text-[#9AA0A6] text-[10px] max-w-lg mx-auto mb-6 font-bold uppercase tracking-[0.2em] leading-relaxed">
                        Experience the difference that quality makes. Browse our exclusive collection today.
                    </p>
                    <button className="btn-premium">Explore Collection</button>
                </div>
            </div>
        </div>
    );
}
