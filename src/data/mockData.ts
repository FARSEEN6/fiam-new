import type { Product } from "../types/product";

export const categories = [
    {
        id: "cat_1",
        name: "Interior Accessories",
        image: "https://images.unsplash.com/photo-1560252829-804f1aedf1be?q=80&w=2070&auto=format&fit=crop",
        slug: "interior-accessories"
    },
    {
        id: "cat_2",
        name: "Exterior Accessories",
        image: "https://images.unsplash.com/photo-1626847037657-fd3622613ce3?q=80&w=2070&auto=format&fit=crop",
        slug: "exterior-accessories"
    },
    {
        id: "cat_3",
        name: "Car Care",
        image: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=2070&auto=format&fit=crop",
        slug: "car-care"
    },
    {
        id: "cat_4",
        name: "Electronics",
        image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=2101&auto=format&fit=crop",
        slug: "electronics"
    }
];

export const featuredProducts: Product[] = [
    {
        id: "prod_1",
        name: "Premium Leather Seat Cover",
        description: "High-quality PU leather seat covers that provide comfort and style to your car interior. Resistant to spills and easy to clean.",
        price: 4999,
        images: ["https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop"],
        category: "Interior Accessories",
        rating: 4.5,
        stock: 10,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "prod_2",
        name: "All-Weather Floor Mats",
        description: "Heavy-duty rubber floor mats designed to protect your car floor from dirt, mud, and water. Custom fit for various models.",
        price: 2499,
        images: ["https://images.unsplash.com/photo-1583267746897-2cf415887172?q=80&w=2070&auto=format&fit=crop"],
        category: "Interior Accessories",
        rating: 4.8,
        stock: 15,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "prod_3",
        name: "LED Headlight Bulbs",
        description: "Super bright LED headlight bulbs for better visibility at night. Easy plug-and-play installation with a long lifespan.",
        price: 1999,
        images: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop"],
        category: "Exterior Accessories",
        rating: 4.7,
        stock: 20,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "prod_4",
        name: "Car Vacuum Cleaner",
        description: "Portable handheld car vacuum cleaner with strong suction power. Comes with multiple attachments for cleaning hard-to-reach areas.",
        price: 1299,
        images: ["https://images.unsplash.com/photo-1553531384-cc64ac80f931?q=80&w=1964&auto=format&fit=crop"],
        category: "Car Care",
        rating: 4.6,
        stock: 8,
        createdAt: Date.now(),
        updatedAt: Date.now()
    }
];
