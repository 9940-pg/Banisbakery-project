import React, { useState, useEffect } from "react";

export default function ProductInformation({ productinfodata }) {
    const product = productinfodata;
    const productBeforeDiscount = product.productsFields.price * 1.2; // Assuming a 20% discount

    // accordion for details
    const [openSection, setOpenSection] = useState(null);

    // State for quantity
    const [quantity, setQuantity] = useState(1);

    // Safe access to featured image
    const getImageUrl = (product) => {
        return product?.featuredImage?.node?.sourceUrl || 
               product?.featuredImage?.sourceUrl || 
               '/default-product-image.jpg'; // fallback image
    };

    // Add to cart function
    const handleAddToCart = (product) => {
        const cartItem = {
            databaseId: product.databaseId,
            image: getImageUrl(product),
            title: product.title,
            slug: product.slug,
            price: product.productsFields.price,
            quantity: quantity,
        };

        // Get existing cart or start with empty array
        const existingCart = JSON.parse(localStorage.getItem("cartItems")) || [];

        // Check if product already exists (based on ID)
        const existingIndex = existingCart.findIndex(item => item.databaseId === cartItem.databaseId);

        if (existingIndex !== -1) {
            // Product already exists: increment quantity by current quantity
            existingCart[existingIndex].quantity += quantity;
        } else {
            // New product: add to cart
            existingCart.push(cartItem);
        }

        // Save back to localStorage
        localStorage.setItem("cartItems", JSON.stringify(existingCart));

        // Notify other components
        window.dispatchEvent(new Event("cartUpdated"));
        
        // Optional: Show success message or reset quantity
        // console.log(`Added ${quantity} item(s) to cart`);
        // setQuantity(1); // Reset to 1 after adding to cart
    };

    // Increment quantity
    const incrementQuantity = () => {
        setQuantity(prev => prev + 1);
    };

    // Decrement quantity
    const decrementQuantity = () => {
        setQuantity(prev => prev > 1 ? prev - 1 : 1);
    };

    // accordion toggle function
    const toggleSection = (section) => {
        setOpenSection((prev) => (prev === section ? null : section));
    };

    return (
        <>
            {/* Product Information */}
            <div className="space-y-4">
                {/* Price */}
                <div className="text-2xl font-semibold text-gray-500 line-through">
                    Dhs. {productBeforeDiscount}
                </div>

                {/* Product Title */}
                <div>
                    <h1 className="text-3xl lg:text-6xl text-gray-900 mb-4" dangerouslySetInnerHTML={{ __html: product.title }}></h1>
                    <p className="text-gray-600 text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: product.productsFields.productShortDescription }}></p>
                </div>

                {/* Price Display  */}
                <div className="text-2xl lg:text-4xl font-bold text-gray-900 my-10">
                    Dhs. {product.productsFields.price}
                </div>

                {/* Quantity and Add to Cart */}
                <div className="flex items-center space-x-4">
                    <div className="flex items-center border border-gray-300 rounded-full bg-white">
                        <button
                            onClick={decrementQuantity}
                            className="w-12 h-12 flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4">
                                </path>
                            </svg>
                        </button>
                        <span className="px-4 py-2 text-lg font-medium min-w-[3rem] text-center">{quantity}</span>
                        <button
                            onClick={incrementQuantity}
                            className="w-12 h-12 flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M12 4v16m8-8H4"></path>
                            </svg>
                        </button>
                    </div>
                    <button 
                        onClick={() => handleAddToCart(product)}
                        className="flex-1 bg-primarycolor text-white py-4 px-8 rounded-full text-2xl font-semibold hover:bg-tertiarycolor transition-colors">
                        Add to cart
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Delivery Information Accordion */}
                    <div className="bg-gray-100 rounded-lg border border-primarycolor/20">
                        <button
                        onClick={() => toggleSection('delivery')}
                        className="w-full flex items-center justify-between p-4 focus:outline-none"
                        >
                        <div className="flex items-center space-x-3">
                            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-900 font-medium">3-Hour Delivery</span>
                        </div>
                        <svg className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${openSection === 'delivery' ? 'rotate-180' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M19 9l-7 7-7-7" />
                        </svg>
                        </button>
                        {openSection === 'delivery' && (
                        <div className="px-4 pt-4 pb-4 text-base text-gray-700 border-t border-gray-200 bg-white">
                            <ul className="list-disc pl-5 space-y-2">
                                <li>For orders before 12AM</li>
                                <li>Same-Day (Morning) Delivery for orders after 12AM</li>
                            </ul>
                        </div>
                        )}
                    </div>

                    {/* Description Accordion */}
                    <div className="bg-gray-100 rounded-lg border border-primarycolor/20">
                        <button
                        onClick={() => toggleSection('description')}
                        className="w-full flex items-center justify-between p-4 focus:outline-none"
                        >
                        <div className="flex items-center space-x-3">
                            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="text-gray-900 font-medium">Description</span>
                        </div>
                        <svg className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${openSection === 'description' ? 'rotate-180' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M19 9l-7 7-7-7" />
                        </svg>
                        </button>
                        {openSection === 'description' && (
                        <div className="px-4 pt-4 pb-4 text-base text-gray-700 border-t border-gray-200 bg-white">
                            <div className="space-y-4" dangerouslySetInnerHTML={{ __html: product.productsFields.productDescription }}></div>
                        </div>
                        )}
                    </div>

                    </div>
            </div>
        </>
    )
}