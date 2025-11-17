import { useEffect, useState, useMemo } from 'react';

export default function CartComponent() {
   const [showCart, setShowCart] = useState(false);

   // Cart item handler
   const [cartItems, setCartItems] = useState([]);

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
      <div className="bg-gray-50 rounded-2xl">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
            
            <div className="lg:grid lg:grid-cols-12 lg:gap-8">
               {/* Cart Items - Left Side */}
               <div className="lg:col-span-8">
                  <div className="bg-white rounded-lg shadow-sm">
                     {cartItems.length === 0 ? (
                        <div className="p-12 text-center">
                           <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                           </svg>
                           <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
                           <p className="text-gray-500 mb-6">Add some items to get started!</p>
                           <a href="/" 
                              onClick={() => setShowCart(false)}
                              className="inline-flex mt-2 bg-primarycolor hover:bg-tertiarycolor text-white px-6 py-3 rounded-full transition-colors font-semibold"
                           >
                              Continue Shopping
                           </a>
                        </div>
                     ) : (
                        <div className="divide-y divide-gray-200">
                           {cartItems.map((item, index) => (
                              <div key={item.databaseId || index} className="p-6 hover:bg-gray-50 transition-colors">
                                 <div className="flex items-start gap-4">
                                    <div className="relative flex-shrink-0">
                                       <img
                                          src={item.image}
                                          alt={item.title}
                                          className="w-24 h-24 object-cover rounded-lg border border-gray-200"
                                       />
                                    </div>
                                    
                                    <div className="flex-1 min-w-0">
                                       <div className="flex justify-between items-start gap-4">
                                          <div className="flex-1">
                                             <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.title}</h3>
                                          </div>
                                          
                                          <button 
                                             onClick={() => handleDelete(item.databaseId)} 
                                             className="inline-flex items-center justify-center size-9 border border-gray-200 rounded-full text-red-600 hover:bg-gray-100"
                                             title="Remove item"
                                          >
                                             <svg className='w-5 h-5' fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M232.7 69.9C237.1 56.8 249.3 48 263.1 48L377 48C390.8 48 403 56.8 407.4 69.9L416 96L512 96C529.7 96 544 110.3 544 128C544 145.7 529.7 160 512 160L128 160C110.3 160 96 145.7 96 128C96 110.3 110.3 96 128 96L224 96L232.7 69.9zM128 208L512 208L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 208zM216 272C202.7 272 192 282.7 192 296L192 488C192 501.3 202.7 512 216 512C229.3 512 240 501.3 240 488L240 296C240 282.7 229.3 272 216 272zM320 272C306.7 272 296 282.7 296 296L296 488C296 501.3 306.7 512 320 512C333.3 512 344 501.3 344 488L344 296C344 282.7 333.3 272 320 272zM424 272C410.7 272 400 282.7 400 296L400 488C400 501.3 410.7 512 424 512C437.3 512 448 501.3 448 488L448 296C448 282.7 437.3 272 424 272z" /></svg>
                                          </button>
                                       </div>
                                       
                                       <div className="flex items-center justify-between mt-4">
                                          <div className="flex items-center gap-1 rounded-lg p-1">
                                             <button 
                                                onClick={() => handleDecrease(item.databaseId)}
                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                             >
                                                −
                                             </button>
                                             <span className="w-12 text-center font-semibold text-gray-900">{item.quantity}</span>
                                             <button 
                                                onClick={() => handleIncrease(item.databaseId)}
                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                             >
                                                +
                                             </button>
                                          </div>
                                          
                                          <div className="text-right">
                                             <p className="text-xl font-bold text-green-700">Dhs {(item.price * item.quantity).toFixed(2)}</p>
                                             <p className="text-sm text-gray-500">Dhs {item.price} each</p>
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     )}
                  </div>
               </div>

               {/* Order Summary - Right Sidebar */}
               <div className="lg:col-span-4 mt-8 lg:mt-0">
                  <div className="bg-white rounded-lg shadow-sm sticky top-8">
                     <div className="p-6 border-b border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900">Cart Summary</h2>
                     </div>
                     
                     <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                           <span className="text-lg font-semibold text-gray-900">Total ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</span>
                           <span className="text-3xl font-bold text-primarycolor">Dhs {cartTotal}</span>
                        </div>
                        <div className="flex justify-between items-center mb-6">
                           <span className="text-lg font-semibold text-gray-900">Shipping</span>
                           <span className="text-lg font-normal text-gray-900">Free Shipping</span>
                        </div>
                        
                        <div className="space-y-3">
                           <a 
                              href="/checkout" 
                              className="flex justify-center items-center text-center w-full bg-primarycolor hover:bg-tertiarycolor text-white font-semibold py-3.5 rounded-full transition-colors"
                           >
                              Proceed to Checkout
                           </a>
                           
                           {cartItems.length === 0 && (
                              <a href="/" 
                                 className="block  text-center w-full border-2 border-gray-300 text-gray-700 font-semibold py-3.5 rounded-full hover:bg-gray-50 transition-colors"
                              >
                                 Continue Shopping
                              </a>
                           )}
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}