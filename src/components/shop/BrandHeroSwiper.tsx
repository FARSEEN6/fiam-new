
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel, Autoplay, Parallax, FreeMode } from 'swiper/modules';
import 'swiper/swiper-bundle.css';
import './BrandHeroSwiper.css';
import type { Brand } from '@/types/brand';
import { Link } from 'react-router-dom';
import { useCountry } from '@/context/CountryContext';

interface BrandHeroSwiperProps {
    brand: Brand;
}

export default function BrandHeroSwiper({ brand }: BrandHeroSwiperProps) {
    const { country } = useCountry();
    const heroProducts = brand.heroProducts || [];

    if (heroProducts.length === 0) {
        return (
            <div className="brand-hero-swiper-container flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-4xl font-black uppercase mb-4">{brand.name}</h2>
                    <p className="text-zinc-500 uppercase tracking-widest text-xs">Awaiting Cinematic Inventory</p>
                </div>
            </div>
        );
    }

    return (
        <div className="brand-hero-swiper-container">
            <div className="brand-hero-logo">
                <img src={brand.logo} alt={brand.name} />
            </div>

            <Swiper
                modules={[Mousewheel, Autoplay, Parallax, FreeMode]}
                loop={true}
                mousewheel={true}
                parallax={true}
                slidesPerView={1}
                breakpoints={{
                    1024: { slidesPerView: 1.2 },
                    1440: { slidesPerView: 1.3 }
                }}
                spaceBetween={0}
                speed={2000}
                autoplay={{
                    delay: 3000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: false,
                }}
                grabCursor={true}
                className="brand-hero-swiper"
            >
                {heroProducts.map((product) => (
                    <SwiperSlide key={product.id} className="brand-hero-slide">
                        {/* Parallax Content Group - Aligned Left */}
                        <div className="brand-hero-slide-content" data-swiper-parallax="-300">
                            <div className="brand-hero-info">
                                <h2 data-swiper-parallax="-150">{product.name}</h2>
                                <p data-swiper-parallax="-250">{product.description || "Professional Hi-Fi selection with advanced driver configuration for extraordinary sound experience."}</p>
                            </div>
                            <div className="brand-hero-price" data-swiper-parallax="-350">
                                {country.currency} {product.prices?.[country.code as keyof typeof product.prices]?.toLocaleString() || product.prices?.IN?.toLocaleString()}
                            </div>
                            <Link to={`/product/${product.id}`} className="brand-hero-explore-btn" data-swiper-parallax="-450">
                                <span>Explore Product</span>
                                <svg width="20" height="20" viewBox="0 0 16 16" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M3.33334 12.6667L12.6667 3.33333M12.6667 3.33333H4.66667M12.6667 3.33333V11.3333"
                                        stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
                                        stroke-linejoin="round" />
                                </svg>
                            </Link>
                        </div>

                        {/* Image Group - Aligned Right & Larger */}
                        <div className="brand-hero-slide-img" data-swiper-parallax="-600">
                            <img src={product.images?.[0]} alt={product.name} />
                        </div>

                        <div className="brand-hero-slide-img-blur">
                            <img src={product.images?.[0]} alt="" />
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
}
