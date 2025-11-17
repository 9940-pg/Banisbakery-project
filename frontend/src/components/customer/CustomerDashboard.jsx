import React, { useEffect, useState } from "react";
import { backendUrl } from '../../utils/backendUrl';
import { getToken } from '../../utils/auth';

export default function CustomerDashboard() {
    const [user, setUser] = useState({
        email: '',
        firstName: '',
        lastName: '',
        id: '',
        phone: ''
    });

    // Fetch logged-in user info from localStorage
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const email = localStorage.getItem('useremail') || '';
        const firstName = localStorage.getItem('userfirstName') || '';
        const lastName = localStorage.getItem('userlastName') || '';
        const id = localStorage.getItem('userid') || '';
        const phone = localStorage.getItem('userphone') || '';

        setUser({ email, firstName, lastName, id, phone });
    }, []);

    // Orders state
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);

    // Fetch customer orders
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const token = getToken();
        if (!token) return; // not logged in

        const fetchOrders = async () => {
            setOrdersLoading(true);
            try {
                const res = await fetch(`${backendUrl}/api/orders`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await res.json();
                if (data && data.success) {
                    const ordersArr = data.data?.orders || [];
                    setOrders(ordersArr);
                } else {
                    console.warn('Failed to load orders', data);
                    setOrders([]);
                }
            } catch (err) {
                console.error('Error fetching orders:', err);
                setOrders([]);
            } finally {
                setOrdersLoading(false);
            }
        };

        fetchOrders();
    }, []);

    return (
        <>
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div>
                        {/* Welcome Header */}
                        <h1 className="text-3xl font-bold mb-6 flex gap-1 flex-col">
                            <small className="block font-normal text-lg">Welcome</small>
                            {user.firstName ? user.firstName : 'Customer'}
                        </h1>

                        {/* Top Cards Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                            {/* My Orders Card */}
                            <a
                                href="/customer/my-orders"
                                className="bg-white p-6 rounded shadow flex items-center justify-between hover:shadow-xl transition-shadow"
                            >
                                <div className="flex flex-col gap-5">
                                    <h2 className="text-5xl font-bold text-primarycolor">
                                        {ordersLoading ? '...' : orders.length}
                                    </h2>
                                    <div className="text-gray-500 text-2xl font-bold">My Orders</div>
                                    <span>
                                        <h3 className="inline-flex text-base text-gray-500 border-t border-gray-200 pt-2">
                                            View more
                                        </h3>
                                    </span>
                                </div>
                                <div className="size-18 md:size-32 text-primarycolor border border-gray-300 rounded-full p-3 md:p-5">
                                    <svg fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                                        <path d="M320 64C326.6 64 332.9 66.7 337.4 71.5L481.4 223.5L481.9 224L560 224C577.7 224 592 238.3 592 256C592 270.5 582.4 282.7 569.2 286.7L523.1 493.9C516.6 523.2 490.6 544 460.6 544L179.3 544C149.3 544 123.3 523.2 116.8 493.9L70.8 286.7C57.6 282.8 48 270.5 48 256C48 238.3 62.3 224 80 224L158.1 224L158.6 223.5L302.6 71.5C307.1 66.7 313.4 64 320 64zM320 122.9L224.2 224L415.8 224L320 122.9zM240 328C240 314.7 229.3 304 216 304C202.7 304 192 314.7 192 328L192 440C192 453.3 202.7 464 216 464C229.3 464 240 453.3 240 440L240 328zM320 304C306.7 304 296 314.7 296 328L296 440C296 453.3 306.7 464 320 464C333.3 464 344 453.3 344 440L344 328C344 314.7 333.3 304 320 304zM448 328C448 314.7 437.3 304 424 304C410.7 304 400 314.7 400 328L400 440C400 453.3 410.7 464 424 464C437.3 464 448 453.3 448 440L448 328z" />
                                    </svg>
                                </div>
                            </a>

                            {/* My Profile Card */}
                            <a
                                href="/customer/my-profile"
                                className="bg-white p-6 rounded shadow flex items-center justify-between hover:shadow-xl transition-shadow"
                            >
                                <div className="flex flex-col gap-5">
                                    <div className="text-gray-500 text-2xl font-bold">My Profile</div>
                                    <span>
                                        <h3 className="inline-flex text-base text-gray-500 border-t border-gray-200 pt-2">
                                            View more
                                        </h3>
                                    </span>
                                </div>
                                <div className="size-18 md:size-32 text-primarycolor border border-gray-300 rounded-full p-3 md:p-5">
                                    <svg fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                                        <path d="M256.1 72C322.4 72 376.1 125.7 376.1 192C376.1 258.3 322.4 312 256.1 312C189.8 312 136.1 258.3 136.1 192C136.1 125.7 189.8 72 256.1 72zM226.4 368L285.8 368C292.5 368 299 368.4 305.5 369.1C304.6 374 304.1 379 304.1 384.1L304.1 476.2C304.1 501.7 314.2 526.1 332.2 544.1L364.1 576L77.8 576C61.4 576 48.1 562.7 48.1 546.3C48.1 447.8 127.9 368 226.4 368zM352.1 476.2L352.1 384.1C352.1 366.4 366.4 352.1 384.1 352.1L476.2 352.1C488.9 352.1 501.1 357.2 510.1 366.2L606.1 462.2C624.8 480.9 624.8 511.3 606.1 530.1L530 606.2C511.3 624.9 480.9 624.9 462.1 606.2L366.1 510.2C357.1 501.2 352 489 352 476.3zM456.1 432C456.1 418.7 445.4 408 432.1 408C418.8 408 408.1 418.7 408.1 432C408.1 445.3 418.8 456 432.1 456C445.4 456 456.1 445.3 456.1 432z" />
                                    </svg>
                                </div>
                            </a>
                        </div>

                        {/* Orders Table Section */}
                        <div className="bg-white p-6 rounded shadow mt-8">
                            <h2 className="text-xl font-bold mb-4">My Recent Orders</h2>

                            {ordersLoading ? (
                                <p>Loading your orders...</p>
                            ) : orders.length === 0 ? (
                                <p className="text-gray-500">You have no orders yet.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Order #
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Date
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Total
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {orders.map((order) => (
                                                <tr key={order.orderNumber}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {order.orderNumber}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        ${order.totalAmount}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap capitalize">
                                                        <span
                                                            className={`px-2 py-1 rounded text-xs font-semibold ${
                                                                order.status === "pending"
                                                                    ? "bg-yellow-100 text-yellow-800"
                                                                    : order.status === "completed"
                                                                    ? "bg-green-100 text-green-800"
                                                                    : "bg-gray-100 text-gray-700"
                                                            }`}
                                                        >
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap space-x-2">
                                                        <button className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                                                            View
                                                        </button>
                                                        {order.status === "pending" && (
                                                            <>
                                                                <button className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">
                                                                    Update
                                                                </button>
                                                                <button className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
