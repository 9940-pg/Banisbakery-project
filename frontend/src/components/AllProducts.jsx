import React, { useState, useMemo } from 'react';
import useSWR from 'swr';
import { fetcher } from '../utils/fetcher';

const AllProducts = () => {
    // State for filters and sorting
    const [currentPage, setCurrentPage] = useState(1);
    const [priceFilter, setPriceFilter] = useState({ min: '', max: '' });
    const [sortBy, setSortBy] = useState('default');
    const [productsPerPage] = useState(20);

    const GET_ALL_PRODUCTS_QUERY = `
        query getAllProductsQuery {
            products(first: 100) {
                nodes {
                    title(format: RENDERED)
                    slug
                    databaseId
                    date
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
    
    const productData = data?.products?.nodes || [];

    // Filter and sort products
    const filteredAndSortedProducts = useMemo(() => {
        let filtered = [...productData];

        // Apply price filter
        if (priceFilter.min !== '' || priceFilter.max !== '') {
            filtered = filtered.filter(product => {
                const price = parseFloat(product.productsFields.price);
                const min = priceFilter.min !== '' ? parseFloat(priceFilter.min) : 0;
                const max = priceFilter.max !== '' ? parseFloat(priceFilter.max) : Infinity;
                return price >= min && price <= max;
            });
        }

        // Apply sorting
        switch (sortBy) {
            case 'price-asc':
                filtered.sort((a, b) => parseFloat(a.productsFields.price) - parseFloat(b.productsFields.price));
                break;
            case 'price-desc':
                filtered.sort((a, b) => parseFloat(b.productsFields.price) - parseFloat(a.productsFields.price));
                break;
            case 'title-asc':
                filtered.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'title-desc':
                filtered.sort((a, b) => b.title.localeCompare(a.title));
                break;
            case 'date-new':
                filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'date-old':
                filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            default:
                // Keep original order
                break;
        }

        return filtered;
    }, [productData, priceFilter, sortBy]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredAndSortedProducts.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const currentProducts = filteredAndSortedProducts.slice(startIndex, endIndex);

    console.log(data, error, isLoading, currentProducts);


    // Early returns after all hooks
    if (error) return <div>Failed to load products.</div>;
    if (isLoading) return <div>Loading products...</div>;

    // Reset to page 1 when filters change
    const handleFilterChange = (newFilter) => {
        setPriceFilter(newFilter);
        setCurrentPage(1);
    };

    const handleSortChange = (newSort) => {
        setSortBy(newSort);
        setCurrentPage(1);
    };

    // Localstorage for cart items
    const handleBuyNow = (product) => {
        const cartItem = {
            databaseId: product.databaseId,
            image: product.featuredImage.node.sourceUrl,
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

    // Pagination component
    const Pagination = () => {
        const pageNumbers = [];
        const maxVisiblePages = 5;
        
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(i);
        }

        return (
            <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-md bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
                >
                    Previous
                </button>
                
                {startPage > 1 && (
                    <>
                        <button
                            onClick={() => setCurrentPage(1)}
                            className="px-3 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300"
                        >
                            1
                        </button>
                        {startPage > 2 && <span className="px-2">...</span>}
                    </>
                )}

                {pageNumbers.map(number => (
                    <button
                        key={number}
                        onClick={() => setCurrentPage(number)}
                        className={`px-3 py-2 rounded-md ${
                            currentPage === number
                                ? 'bg-primarycolor text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                        {number}
                    </button>
                ))}

                {endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && <span className="px-2">...</span>}
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            className="px-3 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300"
                        >
                            {totalPages}
                        </button>
                    </>
                )}

                <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-md bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
                >
                    Next
                </button>
            </div>
        );
    };

    return (
        <>
            <div className="w-full">
                {/* Filters and Sorting Controls */}
                {/* <div className="bg-white p-6 mb-6 border border-[#ddd]"></div> */}
                <div className="w-full">
                    <div className="flex flex-col md:flex-row md:justify-between gap-4 mb-4">
                        {/* Price Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Price Range
                            </label>
                            <div className="flex space-x-2">
                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={priceFilter.min}
                                    onChange={(e) => handleFilterChange({
                                        ...priceFilter,
                                        min: e.target.value
                                    })}
                                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-200"
                                />
                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={priceFilter.max}
                                    onChange={(e) => handleFilterChange({
                                        ...priceFilter,
                                        max: e.target.value
                                    })}
                                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-200"
                                />
                            </div>
                        </div>

                        {/* Sort Options */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sort By
                            </label>
                            <select
                                value={sortBy}
                                onChange={(e) => handleSortChange(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-100"
                            >
                                <option value="default">Default</option>
                                <option value="title-asc">Name (A-Z)</option>
                                <option value="title-desc">Name (Z-A)</option>
                                <option value="price-asc">Price (Low to High)</option>
                                <option value="price-desc">Price (High to Low)</option>
                                <option value="date-new">Date (New to Old)</option>
                                <option value="date-old">Date (Old to New)</option>
                            </select>

                            {/* Results Info */}
                            <div className="flex items-end mt-3">
                                <div className="text-sm text-gray-600">
                                    Showing {startIndex + 1}-{Math.min(endIndex, filteredAndSortedProducts.length)} of {filteredAndSortedProducts.length} products
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Clear Filters Button */}
                    {(priceFilter.min !== '' || priceFilter.max !== '' || sortBy !== 'default') && (
                        <div className="mt-4">
                            <button
                                onClick={() => {
                                    setPriceFilter({ min: '', max: '' });
                                    setSortBy('default');
                                    setCurrentPage(1);
                                }}
                                className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Products Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-0 hotdealsproducts-row">
                    {currentProducts.length > 0 ? (
                        currentProducts.map((product) => (
                            <div className="flex" key={product.databaseId}>
                                <div className="product-card bg-white p-6 text-center">
                                    <a href={`/products/${product.slug}`} className='block w-full'>
                                        <div className="aspect-square mb-4 overflow-hidden rounded-xl">
                                            <img src={product.featuredImage?.node?.sourceUrl || '/placeholder.png'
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
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12">
                            <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && <Pagination />}
            </div>
        </>
    );
};

export default AllProducts;