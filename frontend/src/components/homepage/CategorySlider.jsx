import React from 'react';
import useSWR from 'swr';
import { fetcher } from '../../utils/fetcher';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';

const CategorySlider = () => {
    
    const GET_ALL_CATEGORIES_QUERY = `
        query getAllCategoriesQuery {
            categories {
                nodes {
                    count
                    databaseId
                    link
                    name
                    slug
                    thumbnailId
                    thumbnailUrl
                }
            }
        }
    `;

    const { data, error, isLoading } = useSWR(GET_ALL_CATEGORIES_QUERY, fetcher);

    if (error) return <div>Failed to load categories.</div>;
    if (isLoading) return <div>Loading categories...</div>;

    const categoryData = data?.categories?.nodes || [];

    return (
        <div className="shopby-category-section">
            <div className="relative">
                <Swiper
                    modules={[Navigation, Autoplay]}
                    slidesPerView={1}
                    spaceBetween={20}
                    loop={true}
                    autoplay={{
                        delay: 4000,
                        disableOnInteraction: false,
                    }}
                    navigation={{
                        nextEl: '.category-swiper-button-next',
                        prevEl: '.category-swiper-button-prev',
                    }}
                    breakpoints={{
                        640: {
                            slidesPerView: 2,
                            spaceBetween: 20,
                        },
                        768: {
                            slidesPerView: 3,
                            spaceBetween: 24,
                        },
                        1024: {
                            slidesPerView: 4,
                            spaceBetween: 24,
                        },
                        1280: {
                            slidesPerView: 5,
                            spaceBetween: 24,
                        },
                        1536: {
                            slidesPerView: 6,
                            spaceBetween: 24,
                        }
                    }}
                    className="categorySwiper"
                >
                    {categoryData.map((category) => (
                        <SwiperSlide key={category.databaseId}>
                            <a
                                href={`/categories/${category.slug}`}
                                className="w-full relative rounded-2xl overflow-hidden group block"
                            >
                                <div className="aspect-square flex items-center justify-center">
                                    <img
                                        src={category.thumbnailUrl || '/images/promoimg5.webp'}
                                        alt={category.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                </div>
                                <div className="flex items-end justify-center p-4 text-center absolute top-0 right-0 bottom-0 left-0 bg-gradient-to-b from-transparent to-gray-900/60">
                                    <h3 className="text-xl text-white capitalize">{category.name}</h3>
                                </div>
                            </a>
                        </SwiperSlide>
                    ))}
                </Swiper>

                {/* Navigation Arrows */}
                <div className="category-swiper-button-prev swiper-button-prev swiper-navigation-button !w-10 !h-10 !bg-white !rounded-full !shadow-lg !border !border-gray-200 after:!text-sm after:!font-bold after:!text-gray-600 !left-0 !top-1/2 !-translate-y-1/2 hover:!bg-gray-50 !transition-colors">
                </div>
                <div className="category-swiper-button-next swiper-button-next swiper-navigation-button !w-10 !h-10 !bg-white !rounded-full !shadow-lg !border !border-gray-200 after:!text-sm after:!font-bold after:!text-gray-600 !right-0 !top-1/2 !-translate-y-1/2 hover:!bg-gray-50 !transition-colors">
                </div>
            </div>
        </div>
    );
};

export default CategorySlider;