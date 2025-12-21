import React from 'react';
import useSWR from 'swr';
import { fetcher } from '../../utils/fetcher';

const HotDealsProducts = () => {

    const GET_ALL_PRODUCTS_QUERY = `
        query getAllProductsQuery {
            products(first: 8) {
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
        <>
            <div className="w-full">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-0 hotdealsproducts-row">

                    {productData.map((product) => (
                        <div className="flex" key={product.databaseId}>
                            <div className="product-card bg-white p-6 text-center">
                                <a href={`/products/${product.slug}`} className='block w-full'>
                                    <div className="aspect-square mb-4 overflow-hidden rounded-xl">
                                        <img src={product.featuredImage?.node?.sourceUrl || '/images/product1.jpg'
} alt="Banis Bakeries" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="mb-2">
                                        <p className="text-sm text-gray-600 font-medium">Dhs. {product.productsFields.price}</p>
                                    </div>
                                    <h3 className="text-2xl text-gray-900 mb-3">{product.title}</h3>
                                </a>
                                <button onClick={() => handleBuyNow(product)} className="buy-btn w-full flex items-center justify-center py-3 px-6 border border-primarycolor bg-white hover:bg-primarycolor text-primarycolor hover:text-white hover:border-transparent rounded-full font-medium">
                                    Buy now
                                    <span className="size-5 ml-2">
                                        <svg id="Outlined" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                                            <g id="Fill">
                                                <path d="M10,24a3,3,0,1,0,3,3A3,3,0,0,0,10,24Zm0,4a1,1,0,1,1,1-1A1,1,0,0,1,10,28Z"></path>
                                                <path d="M22,24a3,3,0,1,0,3,3A3,3,0,0,0,22,24Zm0,4a1,1,0,1,1,1-1A1,1,0,0,1,22,28Z"></path>
                                                <path d="M6.78,6,6.35,4.27A3,3,0,0,0,3.44,2H2V4H3.44a1,1,0,0,1,1,.76L8,19.24H8l.37,1.49A3,3,0,0,0,11.31,23H25V21H11.31a1,1,0,0,1-1-.76l-.12-.5L25,16.25a3,3,0,0,0,2.23-2.19l2-8.06Zm18.55,7.58a1,1,0,0,1-.75.73L9.73,17.8,7.28,8H26.72Z"></path>
                                            </g>
                                        </svg>
                                    </span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default HotDealsProducts;