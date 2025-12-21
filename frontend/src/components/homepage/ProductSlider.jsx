import React from 'react';
import useSWR from 'swr';
import { fetcher } from '../../utils/fetcher';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const ProductSlider = () => {

    const GET_ALL_PRODUCTS_QUERY = `
        query getAllProductsQuery {
            products(first: 30) {
                nodes {
                    title(format: RENDERED)
                    slug
                    databaseId
                    categories {
                        nodes {
                            name
                            databaseId
                        }
                    }
                    productsFields {
                        price
                    }
                    featuredImage {
                        node {
                            sourceUrl
                        }
                    }
                }
            }
        }
    `;

    const { data, error, isLoading } = useSWR(GET_ALL_PRODUCTS_QUERY, fetcher);

    if (error) return <div>Failed to load products.</div>;
    if (isLoading) return <div>Loading products...</div>;

    const productData = data?.products?.nodes || [];

    const CartIcon = () => (
        <svg
            className="size-5"
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
        >
            <g>
                <path d="M10,24a3,3,0,1,0,3,3A3,3,0,0,0,10,24Zm0,4a1,1,0,1,1,1-1A1,1,0,0,1,10,28Z"></path>
                <path d="M22,24a3,3,0,1,0,3,3A3,3,0,0,0,22,24Zm0,4a1,1,0,1,1,1-1A1,1,0,0,1,22,28Z"></path>
                <path d="M6.78,6,6.35,4.27A3,3,0,0,0,3.44,2H2V4H3.44a1,1,0,0,1,1,.76L8,19.24H8l.37,1.49A3,3,0,0,0,11.31,23H25V21H11.31a1,1,0,0,1-1-.76l-.12-.5L25,16.25a3,3,0,0,0,2.23-2.19l2-8.06Zm18.55,7.58a1,1,0,0,1-.75.73L9.73,17.8,7.28,8H26.72Z"></path>
            </g>
        </svg>
    );

    const ChevronLeft = () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
    );

    const ChevronRight = () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
        </svg>
    );

    // Localstorage for cart items
    const handleBuyNow = (product) => {
        const cartItem = {
            databaseId: product.databaseId,
            image: product.featuredImage?.node?.sourceUrl || '/images/product1.jpg'
,
            title: product.title,
            slug: product.slug,
            price: product.productsFields.price,
            quantity: 1,
        };

        // Get existing cart or start with empty array
        const existingCart = JSON.parse(localStorage.getItem("cartItems")) || [];

        // Check if product already exists (based on ID)
        const existingIndex = existingCart.findIndex(item => item.databaseId === cartItem.databaseId);

        if (existingIndex !== -1) {
            // Product already exists: increment quantity
            existingCart[existingIndex].quantity += 1;
        } else {
            // New product: add to cart
            existingCart.push(cartItem);
        }

        // Save back to localStorage
        localStorage.setItem("cartItems", JSON.stringify(existingCart));

        // 👇 Notify other components
        window.dispatchEvent(new Event("cartUpdated"));
    };

    return (
        <div className="relative pb-10">
            {/* Navigation Arrows */}
            <div className="absolute top-1/2 -translate-y-1/2 left-4 z-10">
                <button className="swiper-button-prev-custom bg-primarycolor/50 hover:bg-primarycolor/80 text-white w-12 h-12 rounded-full flex items-center justify-center transition-colors shadow-lg">
                    <ChevronLeft />
                </button>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 right-4 z-10">
                <button className="swiper-button-next-custom bg-primarycolor/50 hover:bg-primarycolor/80 text-white w-12 h-12 rounded-full flex items-center justify-center transition-colors shadow-lg">
                    <ChevronRight />
                </button>
            </div>

            {/* Swiper */}
            <Swiper
                modules={[Navigation, Pagination]}
                spaceBetween={0}
                slidesPerView={1}
                loop={true}
                grabCursor={true}
                centeredSlides={false}
                speed={600}
                breakpoints={{
                    640: {
                        slidesPerView: 2,
                        spaceBetween: 0,
                    },
                    768: {
                        slidesPerView: 3,
                        spaceBetween: 0,
                    },
                    1024: {
                        slidesPerView: 4,
                        spaceBetween: 0,
                    },
                    1280: {
                        slidesPerView: 4,
                        spaceBetween: 0,
                    }
                }}
                navigation={{
                    nextEl: '.swiper-button-next-custom',
                    prevEl: '.swiper-button-prev-custom',
                }}
                pagination={{
                    el: '.ourproducts-swiper-pagination',
                    clickable: true,
                    bulletClass: 'ourproducts-swiper-pagination-bullet',
                    bulletActiveClass: 'ourproducts-swiper-pagination-bullet-active',
                    renderBullet: function (index, className) {
                        return `<span class="${className} w-3 h-3 bg-gray-300 rounded-full inline-block mx-1 cursor-pointer transition-all duration-300"></span>`;
                    },
                }}
                className="productsSwiper pb-10"
            >
                {productData.map((product) => (
                    <SwiperSlide key={product.databaseId}>
                        <div className="product-card bg-white p-6 text-center">
                            <a href={`/products/${product.slug}`} className='block w-full'>
                                <div className="aspect-square mb-4 overflow-hidden rounded-xl block">
                                    <img
                                        src={product.featuredImage?.node?.sourceUrl || '/images/product1.jpg'
}
                                        alt="Banis Bakeries"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="mb-2">
                                    <p className="text-sm text-gray-600 font-medium">Dhs. {product.productsFields.price}</p>
                                </div>
                                <h3 className="text-2xl text-gray-900 mb-3">
                                    {product.title}
                                </h3>
                            </a>
                            <button onClick={() => handleBuyNow(product)} className="buy-btn w-full flex items-center justify-center py-3 px-6 border border-primarycolor bg-white hover:bg-primarycolor text-primarycolor hover:text-white hover:border-transparent rounded-full font-medium transition-all duration-300">
                                Buy now
                                <span className="ml-2">
                                    <CartIcon />
                                </span>
                            </button>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* Pagination Dots */}
            <div className="swiper-pagination mt-8 ourproducts-swiper-pagination"></div>
        </div>
    );
};

export default ProductSlider;