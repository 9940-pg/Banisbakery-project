import { useEffect, useRef, useState, useMemo } from 'react';

export default function Header() {
  const [showSearch, setShowSearch] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const searchInputRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  // Cart item handler
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSearch(false);
        setShowCart(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      setTimeout(() => searchInputRef.current.focus(), 100);
    }
  }, [showSearch]);

  // Load cart data from localStorage on mount
  useEffect(() => {
    const loadCartItems = () => {
      const storedItems = localStorage.getItem('cartItems');
      if (storedItems) {
        setCartItems(JSON.parse(storedItems));
      }
    };

    // Initial load
    loadCartItems();

    // Listen for cart updates from other components
    window.addEventListener('cartUpdated', loadCartItems);

    // Cleanup
    return () => {
      window.removeEventListener('cartUpdated', loadCartItems);
    };
  }, []);

  // Delete item function
  const handleDelete = (databaseId) => {
    const updatedCart = cartItems.filter(item => item.databaseId !== databaseId);
    localStorage.setItem('cartItems', JSON.stringify(updatedCart));
    setCartItems(updatedCart);

    // Dispatch cartUpdated event to notify other components
    window.dispatchEvent(new Event('cartUpdated'));
  };

  // Handle increase and decrease of item quantity
  const handleIncrease = (databaseId) => {
    const updatedCart = cartItems.map(item => {
      if (item.databaseId === databaseId) {
        return { ...item, quantity: item.quantity + 1 };
      }
      return item;
    });
    localStorage.setItem('cartItems', JSON.stringify(updatedCart));
    setCartItems(updatedCart);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleDecrease = (databaseId) => {
    const updatedCart = cartItems.map(item => {
      if (item.databaseId === databaseId && item.quantity > 1) {
        return { ...item, quantity: item.quantity - 1 };
      }
      return item;
    });
    localStorage.setItem('cartItems', JSON.stringify(updatedCart));
    setCartItems(updatedCart);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  // Handle the cart summary calculation
  const cartTotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      const price = Number(item?.price) || 0;
      const quantity = item?.quantity ?? 1;
      return total + price * quantity;
    }, 0).toFixed(2);
  }, [cartItems]);

  return (
    <>
      <header
        id="mainnavigation"
        className={`fixed z-20 top-0 left-0 right-0 transition-all duration-300 lg:bg-transparent ${scrolled ? 'mainnavigation-fixed' : ''}`}
      >
        <div className="w-full">
          <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start justify-between h-16">
              <a href="/" className="flex flex-shrink-0 items-center logo">
                <img src="/images/logo-final.svg" alt="Banis Bakeries" className="w-30 h-auto lg:w-[70%] transition-all duration-300" />
              </a>

              <div className="flex items-center lg:mt-5 lg:pl-10 lg:rounded-full h-16 transition-all duration-300 mainnavigation-link lg:bg-[#FFDCD3]/80 lg:backdrop-blur-xs">
                <nav className="hidden lg:flex items-center space-x-5 lg:mr-10">
                  {['Cakes', 'Specials & Sweets', 'Others', 'About Us'].map((menu, i) => (
                    <div className="relative dropdown" key={i}>
                      <button className="text-base flex items-center text-gray-900 font-semibold hover:text-green-700 transition-colors">
                        {menu}
                        <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      {/* Replace with specific dropdown contents per section */}
                      <div className="dropdown-content absolute top-full left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-50">
                        <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sample Item</a>
                      </div>
                    </div>
                  ))}
                </nav>

                <div className="flex items-center justify-between lg:justify-baseline px-16 lg:px-0 space-x-2 lg:space-x-4 fixed lg:static bottom-0 lg:bottom-auto right-0 lg:right-auto left-0 lg:left-auto bg-white/90 lg:bg-transparent w-full lg:w-auto shadow-[0_1px_50px_5px_rgba(0,0,0,0.2)] lg:shadow-none z-20">
                  <button className="p-2 text-gray-600 hover:text-gray-900" onClick={() => setShowSearch(true)}>
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                  <a href="/customer" className="p-2 text-gray-600 hover:text-gray-900">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </a>
                  <button className="relative p-2 lg:mr-10 text-gray-600 hover:text-gray-900" onClick={() => setShowCart(true)}>
                    <svg className="size-6" fill="currentColor" viewBox="0 0 32 32">
                      <path d="M10,24a3,3,0,1,0,3,3A3,3,0,0,0,10,24Zm0,4a1,1,0,1,1,1-1A1,1,0,0,1,10,28Z" />
                      <path d="M22,24a3,3,0,1,0,3,3A3,3,0,0,0,22,24Zm0,4a1,1,0,1,1,1-1A1,1,0,0,1,22,28Z" />
                      <path d="M6.78,6,6.35,4.27A3,3,0,0,0,3.44,2H2V4H3.44a1,1,0,0,1,1,.76L8,19.24l.37,1.49A3,3,0,0,0,11.31,23H25V21H11.31a1,1,0,0,1-1-.76l-.12-.5L25,16.25a3,3,0,0,0,2.23-2.19l2-8.06Zm18.55,7.58a1,1,0,0,1-.75.73L9.73,17.8,7.28,8H26.72Z" />
                    </svg>
                    <span className="absolute -top-1 -right-1 bg-primarycolor text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItems.length}
                    </span>
                  </button>
                  <button className="lg:hidden pt-2 pb-2 pl-2 text-gray-600 hover:text-gray-900" onClick={() => setShowMobileMenu(true)}>
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <div className="hidden lg:flex items-center h-20 lg:bg-white rounded-full rightlogo">
                    <img src="/images/right-logo-2.svg" className="h-full" alt="Banis Bakeries" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {showSearch && (
        <div id="searchOverlay" className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-50" onClick={(e) => e.target.id === 'searchOverlay' && setShowSearch(false)}>
          <div className="max-w-2xl mx-auto pt-20 px-4">
            <div className="bg-white rounded-lg p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl text-gray-900">Search Products</h3>
                <button onClick={() => setShowSearch(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="relative">
                <input ref={searchInputRef} type="text" placeholder="Search for cupcakes, cakes, cookies..." className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="mt-4">
                <p className="text-sm text-gray-600">Popular searches: Signature Cakes, Premium Cakes, Mango Cakes, Eid Special Gifts</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <div id="cartOverlay" className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-50" onClick={(e) => e.target.id === 'cartOverlay' && setShowCart(false)}>
          <div id="cartDrawer" className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl overflow-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-2xl text-gray-900">Shopping Cart ({cartItems.length})</h3>
              <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-6 px-6 pb-0">
                {cartItems.length === 0 ? (
                  <p className="text-gray-700 text-xl text-center mb-3">Your cart is empty.</p>
                ) : (
                  cartItems.map((item, index) => (
                    <div key={item.databaseId || index} className="flex items-start space-x-4 mb-6 pb-6 border-b border-gray-200">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="text-xl text-gray-900">{item.title}</h4>
                        <div className="flex justify-between mt-2">
                          <div className="flex flex-col gap-2">
                            <span className="font-semibold text-green-700">Dhs {item.price * item.quantity}</span>
                            <div className="flex items-center space-x-2">
                              <button onClick={() => handleDecrease(item.databaseId)}
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                              >-</button>
                              <span className="w-8 text-center">{item.quantity}</span>
                              <button onClick={() => handleIncrease(item.databaseId)}
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                              >+</button>
                            </div>
                          </div>
                          <button onClick={() => handleDelete(item.databaseId)} className='inline-flex items-center justify-center size-9 border border-gray-200 rounded-full text-red-600 hover:bg-gray-100'>
                            <svg className='size-5' fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M232.7 69.9C237.1 56.8 249.3 48 263.1 48L377 48C390.8 48 403 56.8 407.4 69.9L416 96L512 96C529.7 96 544 110.3 544 128C544 145.7 529.7 160 512 160L128 160C110.3 160 96 145.7 96 128C96 110.3 110.3 96 128 96L224 96L232.7 69.9zM128 208L512 208L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 208zM216 272C202.7 272 192 282.7 192 296L192 488C192 501.3 202.7 512 216 512C229.3 512 240 501.3 240 488L240 296C240 282.7 229.3 272 216 272zM320 272C306.7 272 296 282.7 296 296L296 488C296 501.3 306.7 512 320 512C333.3 512 344 501.3 344 488L344 296C344 282.7 333.3 272 320 272zM424 272C410.7 272 400 282.7 400 296L400 488C400 501.3 410.7 512 424 512C437.3 512 448 501.3 448 488L448 296C448 282.7 437.3 272 424 272z"/></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}

            </div>
            {/* Cart Summary */}
            {cartItems.length !== 0 ? (
              <>
                <div className="pt-0 px-6 pb-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-3xl font-bold text-primarycolor">Dhs {cartTotal}</span>
                  </div>
                  <a href="/cart" className="flex justify-center items-center text-center w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition-colors">
                    View cart
                  </a>
                  <a href="/checkout" className="flex justify-center items-center text-center mt-2 w-full bg-primarycolor hover:bg-tertiarycolor text-white font-semibold py-3 rounded-lg transition-colors">
                    Proceed to Checkout
                  </a>
                </div>
              </>
            ) : (
              <>
                <div className="pt-0 px-6 pb-6">
                  <button onClick={() => setShowCart(false)} className="w-full mt-2 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition-colors">
                        Continue Shopping
                      </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div id="mobileMenu" className="lg:hidden py-4 bg-white fixed top-0 right-0 bottom-0 left-10 pt-12 px-6 pb-10 z-[20] shadow-2xl">
          <button onClick={() => setShowMobileMenu(false)} className="size-5 absolute top-4 right-4 text-primarycolor hover:text-secondarycolor">
            <svg fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
              <path d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z" />
            </svg>
          </button>
          <div className="space-y-4">
            <a href="#" className="block text-gray-900 font-medium">Cakes</a>
            <a href="#" className="block text-gray-900 font-medium">Specials & Sweets</a>
            <a href="#" className="block text-gray-900 font-medium">Cream Puff & Donuts</a>
            <a href="#" className="block text-gray-900 font-medium">Gift Boxes</a>
            <a href="#" className="block text-gray-900 font-medium">Breads</a>
            <a href="#" className="block text-gray-900 font-medium">Candles & Balloons</a>
          </div>
        </div>
      )}
    </>
  );
}
