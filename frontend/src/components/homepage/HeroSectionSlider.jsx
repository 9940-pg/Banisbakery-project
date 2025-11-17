import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade, Keyboard, A11y } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const HeroSectionSlider = () => {
    const slides = [
        {
            id: 1,
            images: [
                { src: '/images/heroimg1.webp', alt: 'Banis Bakeries' },
                { src: '/images/heroimg2.webp', alt: 'Banis Bakeries' }
            ]
        },
        {
            id: 2,
            images: [
                { src: '/images/heroimg3.webp', alt: 'Banis Bakeries' },
                { src: '/images/heroimg4.webp', alt: 'Banis Bakeries' }
            ]
        }
    ];

    return (
        <>
            {/* Right Swiper Section */}
            <div className="w-full h-auto flex lg:w-[70%]">
                <div className="w-full lg:pl-20">
                    <Swiper
                        modules={[Navigation, Pagination, Autoplay, EffectFade, Keyboard, A11y]}
                        loop={true}
                        autoplay={{
                            delay: 5000,
                            disableOnInteraction: false,
                        }}
                        pagination={false}
                        navigation={false}
                        effect="fade"
                        speed={800}
                        slidesPerView={1}
                        spaceBetween={0}
                        grabCursor={true}
                        keyboard={{
                            enabled: true,
                        }}
                        a11y={{
                            prevSlideMessage: 'Previous slide',
                            nextSlideMessage: 'Next slide',
                        }}
                        className="heroSwiper h-full"
                    >
                        {slides.map((slide) => (
                            <SwiperSlide key={slide.id}>
                                <div className="flex flex-col sm:flex-row gap-5 w-full h-auto">
                                    {slide.images.map((image, index) => (
                                        <div key={index} className="block w-full h-[70vh] lg:h-[85vh]">
                                            <img
                                                src={image.src}
                                                alt={image.alt}
                                                className="w-full h-full object-cover rounded-4xl"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>
        </>
    );
};

export default HeroSectionSlider;