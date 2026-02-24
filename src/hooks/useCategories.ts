
import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '@/firebase/config';

export interface Category {
    id: string;
    name: string;
    image: string;
    description: string;
}

export const useCategories = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const productsRef = ref(rtdb, 'products');

        const unsubscribe = onValue(productsRef, (snapshot) => {
            if (snapshot.exists()) {
                const products = snapshot.val();
                const categorySet = new Set<string>();

                // Extract unique categories from products
                Object.values(products as Record<string, { category?: string }>).forEach((product) => {
                    if (product.category && product.category !== 'Other') {
                        categorySet.add(product.category);
                    }
                });

                const uniqueCategories: Category[] = [];

                categorySet.forEach(name => {
                    uniqueCategories.push({
                        id: name.toLowerCase().replace(/\s+/g, '-'),
                        name: name,
                        // Since we don't have images for categories in products, we might need a better solution later.
                        // For now, we avoid random seed images if we want to remove "demo" feel, 
                        // but keeping a placeholder is safer than broken image.
                        // But user said "remove demo categories".
                        // I will use a placeholder service or just empty string if no image logic exists.
                        // Actually, sticking to a generic placeholder is fine, but let's make it static.
                        image: '/assets/placeholder-category.jpg',
                        description: 'Premium automotive accessories'
                    });
                });

                setCategories(uniqueCategories);
            } else {
                setCategories([]);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);


    return { categories, loading };
};

