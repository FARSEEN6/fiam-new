
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
    return (
        <div className="pt-24 min-h-screen bg-[#0A0A0B] text-[#F5F7FA] selection:bg-[#3B82F6] selection:text-white">
            <div className="container mx-auto px-6 py-12">
                <div className="mb-12 text-center">
                    <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#3B82F6] mb-4 block">Direct Access</span>
                    <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight mb-4">Concierge Services</h1>
                    <p className="text-[#9AA0A6] text-[10px] md:text-xs max-w-sm mx-auto font-bold uppercase tracking-widest leading-relaxed">
                        We are here to assist you with your inquiries. Contact our dedicated support team.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Contact Info */}
                    <div className="space-y-6">
                        <div className="p-8 bg-[#111214] border border-[#262A30] rounded-sm">
                            <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-[#3B82F6] mb-8">Get in Touch</h3>

                            <div className="space-y-8">
                                <div className="flex items-start gap-4 group">
                                    <div className="w-10 h-10 border border-[#262A30] flex items-center justify-center text-[#9AA0A6] group-hover:text-white group-hover:border-[#3B82F6] transition-all duration-300 rounded-sm">
                                        <Phone size={16} strokeWidth={1} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-bold uppercase text-[#52525B] mb-1 tracking-widest">Phone Support</p>
                                        <p className="text-sm font-bold tracking-widest">+91 98765 43210</p>
                                        <p className="text-[9px] text-[#52525B] font-bold uppercase mt-1 tracking-widest">Mon-Fri, 9am - 6pm</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 group">
                                    <div className="w-10 h-10 border border-[#262A30] flex items-center justify-center text-[#9AA0A6] group-hover:text-white group-hover:border-[#3B82F6] transition-all duration-300 rounded-sm">
                                        <Mail size={16} strokeWidth={1} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-bold uppercase text-[#52525B] mb-1 tracking-widest">Email</p>
                                        <p className="text-sm font-bold tracking-widest lowercase">concierge@fiam.com</p>
                                        <p className="text-[9px] text-[#52525B] font-bold uppercase mt-1 tracking-widest">24/7 Priority Support</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 group">
                                    <div className="w-10 h-10 border border-[#262A30] flex items-center justify-center text-[#9AA0A6] group-hover:text-white group-hover:border-[#3B82F6] transition-all duration-300 rounded-sm">
                                        <MapPin size={16} strokeWidth={1} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-bold uppercase text-[#52525B] mb-1 tracking-widest">Headquarters</p>
                                        <p className="text-sm font-bold tracking-widest">Tirur, Kerala</p>
                                        <p className="text-[9px] text-[#52525B] font-bold uppercase mt-1 tracking-widest">India</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Simple Form */}
                    <div className="p-8 bg-[#111214] border border-[#262A30] rounded-sm">
                        <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-[#3B82F6] mb-8">Send a Message</h3>
                        <form className="space-y-6">
                            <div>
                                <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#52525B] mb-2">Name</label>
                                <input type="text" className="w-full border-b border-[#262A30] py-2 outline-none focus:border-[#3B82F6] transition-colors bg-transparent text-sm placeholder:text-[#262A30]" placeholder="YOUR NAME" />
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#52525B] mb-2">Email</label>
                                <input type="email" className="w-full border-b border-[#262A30] py-2 outline-none focus:border-[#3B82F6] transition-colors bg-transparent text-sm placeholder:text-[#262A30]" placeholder="YOUR@EMAIL.COM" />
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#52525B] mb-2">Message</label>
                                <textarea className="w-full border-b border-[#262A30] py-2 outline-none focus:border-[#3B82F6] transition-colors bg-transparent h-24 resize-none text-sm placeholder:text-[#262A30]" placeholder="HOW CAN WE HELP?" />
                            </div>
                            <button type="submit" className="btn-premium w-full !py-3 font-black">
                                Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
