import type { Brand } from "@/types/brand";

export const brands: Brand[] = [
    {
        id: "1",
        name: "Brand 1",
        slug: "brand-1",
        logo: "/brand-1-logo.png",
        hero: {
            title: "Brand 1",
            tagline: "Brand 1",
            images: ["/brand-1-hero-1.jpg", "/brand-1-hero-2.jpg"]
        },
        description: "Experience the pinnacle of automotive engineering and luxury design.",
        story: "Founded on the principles of innovation and excellence, Brand 1 has been leading the industry for decades.",
        storyImage: "/brand-1-story.jpg",
        cardImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800",
        characterImage: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=600"
    }

];
