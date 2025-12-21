import { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl } from '../utils/backendUrl';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from "@stripe/react-stripe-js";

import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";




const stripePromise = loadStripe(import.meta.env.PUBLIC_STRIPE_PUBLISHABLE_KEY);





function CheckoutPage() {
    const stripe = useStripe();
const elements = useElements();
 const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
    

    // Auth form data
    const [authData, setAuthData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: ''
    });

    // Form data
    const [formData, setFormData] = useState({
        paymentMethod: 'cash',
        shippingAddress: {
            firstName: '',
            lastName: '',
            address1: '',
            city: '',
            state: 'Dubai',
            postalCode: '25314',
            country: 'UAE',
            phone: ''
        },
        billingAddress: {
            firstName: '',
            lastName: '',
            address1: '',
            city: '',
            state: 'Dubai',
            postalCode: '25314',
            country: 'UAE'
        },
        deliveryDate: '',
        deliveryTime: '10:00 AM - 2:00 PM',
        orderNotes: '',
        discountAmount: 0,
        sameAsShipping: true
    });

    // Load cart items and check authentication
    useEffect(() => {
        const storedItems = localStorage.getItem('cartItems');
        if (storedItems) {
            setCartItems(JSON.parse(storedItems));
        }

        // Check if user is authenticated
        const token = localStorage.getItem('authToken');
        if (token) {
            setIsAuthenticated(true);
        }
    }, []);

    // Calculate totals
    const subtotal = cartItems.reduce((total, item) => {
        return total + (Number(item.price) * item.quantity);
    }, 0);

    const shipping = 0;
    const tax = subtotal * 0.05;
    const discount = formData.discountAmount;
    const total = subtotal + shipping + tax - discount;

    // Handle input changes
    const handleInputChange = (section, field, value) => {
        if (section === 'shipping' || section === 'billing') {
            setFormData(prev => ({
                ...prev,
                [`${section}Address`]: {
                    ...prev[`${section}Address`],
                    [field]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    // Handle same as shipping checkbox
    const handleSameAsShipping = (checked) => {
        setFormData(prev => ({
            ...prev,
            sameAsShipping: checked,
            billingAddress: checked ? { ...prev.shippingAddress } : {
                firstName: '',
                lastName: '',
                address1: '',
                city: '',
                state: '',
                postalCode: '',
                country: ''
            }
        }));
    };

    // Auth form handlers
    const handleAuthInputChange = (field, value) => {
        setAuthData(prev => ({ ...prev, [field]: value }));
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axios.post(`${backendUrl}/api/auth/login`, {
                email: authData.email,
                password: authData.password
            });

            // Store the token
            localStorage.setItem('authToken', response.data.token);
            setIsAuthenticated(true);
            setShowAuthModal(false);
            setAuthData({ email: '', password: '', confirmPassword: '', name: '' });
        } catch (error) {
            alert('Login failed. Please check your credentials.');
            console.error('Login error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const response = await axios.post(`${backendUrl}/api/auth/register`, {
                firstName: authData.firstName,
                lastName: authData.lastName,
                email: authData.email,
                password: authData.password,
                phone: authData.phone
            });

            // Store the token
            localStorage.setItem('authToken', response.data.token);
            setIsAuthenticated(true);
            setShowAuthModal(false);
            setAuthData({ firstName: '', lastName: '', email: '', password: '', phone: '' });
        } catch (error) {
            alert('Registration failed. Please try again.');
            console.error('Registration error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle place order
const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
        setShowAuthModal(true);
        return;
    }

    if (cartItems.length === 0) {
        alert('Your cart is empty.');
        return;
    }

    if (formData.paymentMethod === 'card' && !stripe) {
        alert('Stripe has not loaded yet.');
        return;
    }

    setLoading(true);

    try {
        const token = localStorage.getItem('authToken');

        // 1️⃣ Prepare order items
        const orderItems = cartItems.map(item => ({
            databaseId: item.databaseId,
            quantity: item.quantity
        }));

        // 2️⃣ Prepare order data
        const orderData = {
            orderItems: orderItems,
            paymentMethod: formData.paymentMethod,
            shippingAddress: formData.shippingAddress,
            billingAddress: formData.sameAsShipping
                ? { ...formData.shippingAddress }
                : formData.billingAddress,
            deliveryDate: formData.deliveryDate,
            deliveryTime: formData.deliveryTime,
            orderNotes: formData.orderNotes,
            discountAmount: formData.discountAmount
        };

        // 3️⃣ Create order in backend
        const orderResponse = await axios.post(`${backendUrl}/api/orders`, orderData, {
            headers: {
                "Content-Type": "application/json",
                Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
            }
        });

        const order = orderResponse.data.data.order; // order.id exists
        let paymentIntentId = null;

        // 4️⃣ If payment method is card, create Stripe PaymentIntent
        if (formData.paymentMethod === 'card') {
            const paymentRes = await axios.post(`${backendUrl}/api/payments/create-intent`, {
                orderId: order.id,
                paymentMethod: 'stripe'
            }, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
                }
            });

            const clientSecret = paymentRes.data.data.clientSecret;

            // 5️⃣ Confirm payment with Stripe
            const cardElement = elements.getElement(CardElement);
            if (!cardElement) {
                alert('Card details not loaded yet.');
                setLoading(false);
                return;
            }

            const paymentResult = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: cardElement,
                    billing_details: {
                        name: formData.billingAddress.firstName + " " + formData.billingAddress.lastName,
                        email: authData.email || undefined,
                        address: {
                            line1: formData.billingAddress.address1,
                            city: formData.billingAddress.city,
                            state: formData.billingAddress.state,
                            postal_code: formData.billingAddress.postalCode,
                            country: formData.billingAddress.country
                        }
                    }
                }
            });

            if (paymentResult.error) {
                alert(paymentResult.error.message);

                // Record payment failure in backend
                await axios.post(`${backendUrl}/api/payments/failure`, {
                    paymentIntentId: paymentResult.paymentIntent?.id,
                    failureReason: paymentResult.error.message
                }, {
                    headers: {
                        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`
                    }
                });

                setLoading(false);
                return;
            }

            paymentIntentId = paymentResult.paymentIntent.id;

            // 6️⃣ Confirm payment in backend
            await axios.post(`${backendUrl}/api/payments/confirm`, {
                paymentIntentId: paymentIntentId
            }, {
                headers: {
                    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`
                }
            });
        }

        // 7️⃣ Final success actions
        console.log('Order placed successfully:', orderResponse.data);

        localStorage.removeItem('cartItems');
        setCartItems([]);
        setOrderSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
        console.error('Order error:', error);
        alert('Failed to place order. Please try again.');
    } finally {
        setLoading(false);
    }
};





    // Success screen
    if (orderSuccess) {
        return (
            <div className="bg-gray-50 flex items-center justify-center px-4 py-16">
                <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
                    <p className="text-gray-600 mb-6">Thank you for your purchase. We'll send you a confirmation email shortly.</p>
                    <a href="/" className="inline-block bg-primarycolor hover:bg-tertiarycolor text-white font-semibold px-6 py-3 rounded-lg transition-colors">
                        Continue Shopping
                    </a>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Auth Modal */}
            {showAuthModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {authMode === 'login' ? 'Login to Continue' : 'Create Account'}
                            </h2>
                            <button onClick={() => setShowAuthModal(false)} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {authMode === 'login' ? (
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={authData.email}
                                        onChange={(e) => handleAuthInputChange('email', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        required
                                        value={authData.password}
                                        onChange={(e) => handleAuthInputChange('password', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primarycolor hover:bg-tertiarycolor text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Logging in...' : 'Login'}
                                </button>
                                <p className="text-center text-sm text-gray-600">
                                    Don't have an account?{' '}
                                    <button type="button" onClick={() => setAuthMode('register')} className="text-primarycolor font-semibold hover:underline">
                                        Register
                                    </button>
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={authData.firstName}
                                        onChange={(e) => handleAuthInputChange('firstName', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={authData.lastName}
                                        onChange={(e) => handleAuthInputChange('lastName', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={authData.email}
                                        onChange={(e) => handleAuthInputChange('email', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        required
                                        value={authData.password}
                                        onChange={(e) => handleAuthInputChange('password', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <input
                                        type="text"
                                        required
                                        value={authData.phone}
                                        onChange={(e) => handleAuthInputChange('phone', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primarycolor hover:bg-tertiarycolor text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Creating Account...' : 'Create Account'}
                                </button>
                                <p className="text-center text-sm text-gray-600">
                                    Already have an account?{' '}
                                    <button type="button" onClick={() => setAuthMode('login')} className="text-primarycolor font-semibold hover:underline">
                                        Login
                                    </button>
                                </p>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Main Checkout Page */}
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="mb-6">
                        <a href="/cart" className="inline-flex items-center text-gray-600 hover:text-gray-900">
                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Cart
                        </a>
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

                    <form onSubmit={handlePlaceOrder}>
                        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
                            {/* Left Side - Forms */}
                            <div className="lg:col-span-7 space-y-6">
                                {/* Shipping Address */}
                                <div className="bg-white rounded-lg shadow-sm p-6">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Shipping Address</h2>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.firstName}
                                                onChange={(e) => handleInputChange('shipping', 'firstName', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.lastName}
                                                onChange={(e) => handleInputChange('shipping', 'lastName', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.address1}
                                                onChange={(e) => handleInputChange('shipping', 'address1', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.city}
                                                onChange={(e) => handleInputChange('shipping', 'city', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div className="hidden">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.state}
                                                onChange={(e) => handleInputChange('shipping', 'state', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div className="hidden">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.postalCode}
                                                onChange={(e) => handleInputChange('shipping', 'postalCode', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div className="hidden">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.shippingAddress.country}
                                                onChange={(e) => handleInputChange('shipping', 'country', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                            <input
                                                type="tel"
                                                required
                                                value={formData.shippingAddress.phone}
                                                onChange={(e) => handleInputChange('shipping', 'phone', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Billing Address */}
                                <div className="bg-white rounded-lg shadow-sm p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-xl font-bold text-gray-900">Billing Address</h2>
                                        <label className="flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.sameAsShipping}
                                                onChange={(e) => handleSameAsShipping(e.target.checked)}
                                                className="w-4 h-4 text-primarycolor border-gray-300 rounded focus:ring-primarycolor"
                                            />
                                            <span className="ml-2 text-sm text-gray-700">Same as shipping</span>
                                        </label>
                                    </div>

                                    {!formData.sameAsShipping && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.firstName}
                                                    onChange={(e) => handleInputChange('billing', 'firstName', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.lastName}
                                                    onChange={(e) => handleInputChange('billing', 'lastName', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.address1}
                                                    onChange={(e) => handleInputChange('billing', 'address1', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.city}
                                                    onChange={(e) => handleInputChange('billing', 'city', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.state}
                                                    onChange={(e) => handleInputChange('billing', 'state', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.postalCode}
                                                    onChange={(e) => handleInputChange('billing', 'postalCode', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.billingAddress.country}
                                                    onChange={(e) => handleInputChange('billing', 'country', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Delivery Details */}
                                <div className="bg-white rounded-lg shadow-sm p-6">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Delivery Details</h2>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date *</label>
                                            <input
                                                type="date"
                                                required
                                                value={formData.deliveryDate}
                                                onChange={(e) => handleInputChange(null, 'deliveryDate', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time *</label>
                                            <select
                                                required
                                                value={formData.deliveryTime}
                                                onChange={(e) => handleInputChange(null, 'deliveryTime', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                            >
                                                <option value="10:00 AM - 2:00 PM">10:00 AM - 2:00 PM</option>
                                                <option value="2:00 PM - 6:00 PM">2:00 PM - 6:00 PM</option>
                                                <option value="6:00 PM - 9:00 PM">6:00 PM - 9:00 PM</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Method */}
                            {/* Payment Method */}
<div className="bg-white rounded-lg shadow-sm p-6">
    <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Method</h2>
    <div className="space-y-3">
        <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-primarycolor transition-colors">
            <input
                type="radio"
                name="paymentMethod"
                value="cash"
                checked={formData.paymentMethod === 'cash'}
                onChange={(e) => handleInputChange(null, 'paymentMethod', e.target.value)}
                className="w-4 h-4 text-primarycolor"
            />
            <span className="ml-3 font-medium text-gray-900">Cash on Delivery</span>
        </label>

        <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-primarycolor transition-colors">
            <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={formData.paymentMethod === 'card'}
                onChange={(e) => handleInputChange(null, 'paymentMethod', e.target.value)}
                className="w-4 h-4 text-primarycolor"
            />
            <span className="ml-3 font-medium text-gray-900">Credit/Debit Card</span>
        </label>

        {/* Stripe Card Input */}
{formData.paymentMethod === "card" && (
  <div className="mt-4">
    <label className="block text-gray-700 font-semibold mb-2 text-lg">
      Card Details
    </label>
    <div className="border rounded-lg p-3 bg-white">
      <CardElement
        options={{
          style: {
            base: {
              fontSize: "16px",
              color: "#000",
              "::placeholder": { color: "#888" },
            },
            invalid: {
              color: "#e5424d",
            },
          },
        }}
        className="w-full p-3 border border-gray-300 rounded-lg bg-white"
      />
    </div>
  </div>
)}

    </div>
</div>


                                {/* Order Notes */}
                                <div className="bg-white rounded-lg shadow-sm p-6">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Order Notes (Optional)</h2>
                                    <textarea
                                        value={formData.orderNotes}
                                        onChange={(e) => handleInputChange(null, 'orderNotes', e.target.value)}
                                        rows="4"
                                        placeholder="Any special instructions for delivery..."
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primarycolor focus:border-transparent"
                                    />
                                </div>
                            </div>

                            {/* Right Side - Order Summary */}
                            <div className="lg:col-span-5 mt-8 lg:mt-0">
                                <div className="bg-white rounded-lg shadow-sm sticky top-8">
                                    <div className="p-6 border-b border-gray-200">
                                        <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
                                    </div>

                                    <div className="p-6 max-h-96 overflow-y-auto">
                                        {cartItems.map((item, index) => (
                                            <div key={index} className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                                                <img src={item.image} alt={item.title} className="w-16 h-16 object-cover rounded-lg" />
                                                <div className="flex-1">
                                                    <h4 className="font-medium text-gray-900">{item.title}</h4>
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                </div>
                                                <span className="font-semibold text-gray-900">Dhs {(item.price * item.quantity).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="p-6 space-y-3 border-t border-gray-200">
                                        <div className="flex justify-between text-gray-700">
                                            <span>Subtotal</span>
                                            <span className="font-medium">Dhs {subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-700">
                                            <span>Shipping</span>
                                            <span className="font-medium">Dhs {shipping.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-700">
                                            <span>Tax (5%)</span>
                                            <span className="font-medium">Dhs {tax.toFixed(2)}</span>
                                        </div>
                                        {discount > 0 && (
                                            <div className="flex justify-between text-green-600">
                                                <span>Discount</span>
                                                <span className="font-medium">- Dhs {discount.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="border-t border-gray-200 pt-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-semibold text-gray-900">Total</span>
                                                <span className="text-2xl font-bold text-primarycolor">Dhs {total.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 pt-0">
                                        <button
                                            type="submit"
                                            disabled={loading || cartItems.length === 0}
                                            className="w-full bg-primarycolor hover:bg-tertiarycolor text-white font-semibold py-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {loading ? 'Processing...' : 'Place Order'}
                                        </button>

                                        {!isAuthenticated && (
                                            <p className="text-sm text-center text-gray-500 mt-3">
                                                You'll need to login or register to complete your order
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}


export default function CheckoutPageWrapper() {
    return (
        <Elements stripe={stripePromise}>
            <CheckoutPage />
        </Elements>
    );
}
