import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { BrandStory } from "@/types/home";

interface BrandStoryProps {
    story?: BrandStory | null;
}

export default function BrandStorySection({ story }: BrandStoryProps) {
    // Fallback data if no Firebase data exists
    const fallbackStory: BrandStory = {
        heading: "Driven by Design.",
        description: "At FIAM, we believe your vehicle is an extension of your identity. Our premium collection is curated for those who demand excellence in every detail. From precision-engineered lighting to luxurious interior enhancements, we bring you the finest automotive accessories.",
        imageUrl: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&h=1000&fit=crop",
        ctaText: "Our Story",
        ctaLink: "/about",
        updatedAt: 0,
    };

    const displayStory = story || fallbackStory;

    // Generate CSS filter string
    const getImageFilter = (s: BrandStory) => {
        const filters = [];
        if (s.grayscale) filters.push("grayscale(100%)");
        if (s.brightness && s.brightness !== 100) filters.push(`brightness(${s.brightness}%)`);
        if (s.contrast && s.contrast !== 100) filters.push(`contrast(${s.contrast}%)`);
        return filters.length > 0 ? filters.join(" ") : "none";
    };

    return (
        <section className="py-16 md:py-20">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="relative aspect-square md:aspect-[4/5] bg-[#111214] overflow-hidden">
                        <img
                            src={displayStory.imageUrl}
                            alt="Brand Story"
                            className="absolute inset-0 w-full h-full object-cover"
                            style={{ filter: getImageFilter(displayStory) }}
                        />
                    </div>
                    <div>
                        <h2
                            className="text-2xl md:text-4xl font-bold tracking-tight mb-6"
                            style={{ color: displayStory.titleColor || "#F5F7FA" }}
                        >
                            {displayStory.heading}
                        </h2>
                        <p
                            className="text-xs md:text-sm leading-relaxed mb-6 font-medium whitespace-pre-line opacity-70"
                            style={{ color: displayStory.descriptionColor || "#9AA0A6" }}
                        >
                            {displayStory.description}
                        </p>
                        {displayStory.ctaText && (
                            <Link
                                to={displayStory.ctaLink || "/about"}
                                className="inline-flex items-center gap-2 text-[9px] font-bold tracking-[0.2em] uppercase hover:gap-4 transition-all"
                                style={{
                                    backgroundColor: displayStory.buttonBgColor || "transparent",
                                    color: displayStory.buttonTextColor || "inherit",
                                    padding: displayStory.buttonBgColor ? "0.6rem 1.2rem" : "0",
                                }}
                            >
                                {displayStory.ctaText} <ArrowRight size={12} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
