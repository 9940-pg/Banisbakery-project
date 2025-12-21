import React, { useEffect, useState } from "react";
import { backendUrl } from "../../utils/backendUrl";
import OrdersTable from "../admin/OrdersTable.jsx";

import {
  ShoppingCart,
  DollarSign,
  CheckCircle,
  Clock,
  PackageCheck,
  XCircle,
  AlertTriangle
} from "lucide-react";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

const AdminDashboard = () => {
  const [showModal, setShowModal] = useState(false);
  const [modalOrders, setModalOrders] = useState([]);
  const [modalTitle, setModalTitle] = useState("");

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({});
  const [orderStatus, setOrderStatus] = useState({});
  const [paymentStatus, setPaymentStatus] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [token, setToken] = useState(null);

  // Load token only in browser
  useEffect(() => {
    if (typeof window !== "undefined") {
      const t = localStorage.getItem("token");
      setToken(t);
    }
  }, []);

  // Fetch dashboard only after token loads
  useEffect(() => {
    if (token) {
      fetchDashboard();
    }
  }, [token]);

  const fetchDashboard = async () => {
    try {
      const res = await fetch(`${backendUrl}/api/orders/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.success) {
        setSummary(data.data.summary);
        setOrderStatus(data.data.orderStatus);
        setPaymentStatus(data.data.paymentStatus);
        setRecentOrders(data.data.recentOrders);
      }

      setLoading(false);
    } catch (err) {
      console.error("Dashboard error:", err);
      setLoading(false);
    }
  };

  // Open popup modal for filtered orders
  const openFilterModal = (title, filterKey, filterValue) => {
    const filtered = filterValue
      ? recentOrders.filter((o) => o[filterKey] === filterValue)
      : recentOrders; // total orders → all orders

    setModalOrders(filtered);
    setModalTitle(title);
    setShowModal(true);
  };

  // Bar chart data
  const barData = [
    { name: "Pending", value: orderStatus.pending || 0 },
    { name: "Confirmed", value: orderStatus.confirmed || 0 },
    { name: "Delivered", value: orderStatus.delivered || 0 },
    { name: "Cancelled", value: orderStatus.cancelled || 0 },
  ];

  // Fake monthly revenue (until backend ready)
  const monthlyRevenue = [
    { month: "Jan", revenue: summary.totalRevenue || 0 },
    { month: "Feb", revenue: summary.totalRevenue || 0 },
    { month: "Mar", revenue: summary.totalRevenue || 0 },
    { month: "Apr", revenue: summary.totalRevenue || 0 },
    { month: "May", revenue: summary.totalRevenue || 0 },
  ];

  if (loading) {
    return <p className="text-center py-10 text-lg">Loading Dashboard...</p>;
  }

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* MAIN DASHBOARD CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* Total Orders → go to full orders page */}
        <div
          onClick={() => (window.location.href = "/admin/orders")}
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <ShoppingCart className="mx-auto mb-2 text-blue-500" size={28} />
          <p className="text-gray-500">Total Orders</p>
          <h2 className="text-2xl font-bold">{summary.totalOrders}</h2>
        </div>

        {/* Total Revenue */}
        <div className="bg-white p-6 rounded shadow text-center">
          <DollarSign className="mx-auto mb-2 text-green-500" size={28} />
          <p className="text-gray-500">Total Revenue</p>
          <h2 className="text-2xl font-bold">AED {summary.totalRevenue}</h2>
        </div>

        {/* Paid Orders */}
        <div
          onClick={() => openFilterModal("Paid Orders", "paymentStatus", "paid")}
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <CheckCircle className="mx-auto mb-2 text-green-600" size={28} />
          <p className="text-gray-500">Paid Orders</p>
          <h2 className="text-2xl font-bold">{paymentStatus.paid}</h2>
        </div>

        {/* Unpaid Orders */}
        <div
          onClick={() =>
            openFilterModal("Unpaid Orders", "paymentStatus", "unpaid")
          }
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <AlertTriangle className="mx-auto mb-2 text-yellow-500" size={28} />
          <p className="text-gray-500">Unpaid Orders</p>
          <h2 className="text-2xl font-bold">{paymentStatus.unpaid}</h2>
        </div>

      </div>

      {/* STATUS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">

        <div
          onClick={() => openFilterModal("Pending Orders", "status", "pending")}
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <Clock className="mx-auto mb-2 text-orange-500" size={28} />
          <p className="text-gray-500">Pending</p>
          <h2 className="text-2xl font-bold">{orderStatus.pending}</h2>
        </div>

        <div
          onClick={() =>
            openFilterModal("Confirmed Orders", "status", "confirmed")
          }
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <PackageCheck className="mx-auto mb-2 text-blue-500" size={28} />
          <p className="text-gray-500">Confirmed</p>
          <h2 className="text-2xl font-bold">{orderStatus.confirmed}</h2>
        </div>

        <div
          onClick={() =>
            openFilterModal("Delivered Orders", "status", "delivered")
          }
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <CheckCircle className="mx-auto mb-2 text-green-500" size={28} />
          <p className="text-gray-500">Delivered</p>
          <h2 className="text-2xl font-bold">{orderStatus.delivered}</h2>
        </div>

        <div
          onClick={() =>
            openFilterModal("Cancelled Orders", "status", "cancelled")
          }
          className="bg-white p-6 rounded shadow text-center cursor-pointer hover:shadow-lg transition"
        >
          <XCircle className="mx-auto mb-2 text-red-500" size={28} />
          <p className="text-gray-500">Cancelled</p>
          <h2 className="text-2xl font-bold">{orderStatus.cancelled}</h2>
        </div>

      </div>

      {/* BAR CHART */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Orders by Status</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* REVENUE LINE CHART */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Monthly Revenue</h2>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyRevenue}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* RECENT ORDERS TABLE */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
        <OrdersTable orders={recentOrders} />
      </div>

      {/* POPUP MODAL */}
      {showModal && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"></div>

          <div className="fixed inset-0 flex justify-center items-center p-4 z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-5xl relative animate-scaleIn">

              <button
                className="absolute top-2 right-2 text-gray-600 text-xl hover:text-gray-800"
                onClick={() => setShowModal(false)}
              >
                ✖
              </button>

              <h2 className="text-2xl font-bold mb-4">{modalTitle}</h2>

              {modalOrders.length === 0 ? (
                <p className="text-center text-gray-500 py-4">No orders found.</p>
              ) : (
                <div className="max-h-[70vh] overflow-y-auto">
                  <OrdersTable orders={modalOrders} />
                </div>
              )}
            </div>
          </div>
        </>
      )}

    </div>
  );
};

export default AdminDashboard;
