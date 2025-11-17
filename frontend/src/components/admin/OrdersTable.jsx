import React, { useEffect, useState } from "react";
import { getToken } from "../../utils/auth";

function getCountryCode(location) {
  const map = {
    India: "in",
    Dubai: "ae",
    UAE: "ae",
    America: "us",
    USA: "us",
    UK: "gb",
    England: "gb",
    Canada: "ca"
  };

  return map[location] ? map[location].toLowerCase() : "in"; // default IN
}


// 🔵 STATUS BADGE COMPONENT
function StatusBadge({ status }) {
  const base = "px-3 py-1 rounded-full text-white text-sm font-medium";

  const colors = {
    pending: "bg-yellow-500",
    confirmed: "bg-blue-500",
    delivered: "bg-green-600",
    cancelled: "bg-red-600",
  };

  const colorClass = colors[status] || "bg-gray-500";

  return <span className={`${base} ${colorClass}`}>{status}</span>;
}

export default function OrdersTable({ onSelectOrder = () => {} }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("OrdersTable mounted!");

    const fetchOrders = async () => {
      const token = getToken();
      console.log("Token =", token);

      if (!token) {
        setError("No token found");
        setLoading(false);
        return;
      }

      try {
        console.log("Calling API...");

        const res = await fetch(
          "http://127.0.0.1:8080/api/orders/admin/dashboard",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: token.startsWith("Bearer ")
                ? token
                : `Bearer ${token}`,
            },
          }
        );

        console.log("Response status:", res.status);

        if (!res.ok) {
          const text = await res.text();
          console.error("Fetch error:", text);
          setError("API failed: " + res.status);
          setLoading(false);
          return;
        }

        const data = await res.json();
        console.log("API response:", data);

        const recentOrders =
          data?.data?.recentOrders || data?.recentOrders || [];

        setOrders(recentOrders);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return <div>Loading orders...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!orders.length) return <div>No orders found.</div>;

  return (
 <div className="overflow-hidden rounded-xl shadow-sm border border-gray-200">
  <table className="min-w-full bg-white">
    <thead className="bg-gray-50 border-b border-gray-200">
      <tr>
        <th className="p-4 text-left text-gray-700 font-semibold">Order #</th>
        <th className="p-4 text-left text-gray-700 font-semibold">Customer</th>
        <th className="p-4 text-left text-gray-700 font-semibold">Amount</th>
        <th className="p-4 text-left text-gray-700 font-semibold">Location</th>
        <th className="p-4 text-left text-gray-700 font-semibold">Status</th>
      </tr>
    </thead>

    <tbody>
      {orders.map((order) => (
        <tr
          key={order.orderNumber}
          className="
            hover:bg-gray-100
            transition
            duration-150
            border-b
            border-gray-100
            last:border-none
          "
          onClick={() => onSelectOrder(order.orderNumber)}
        >
          {/* ORDER NUMBER */}
          <td className="p-4 text-gray-800 font-medium">
            {order.orderNumber}
          </td>

          {/* CUSTOMER */}
          <td className="p-4 text-gray-700">
            {order.User
              ? `${order.User.firstName} ${order.User.lastName}`
              : "Unknown"}
          </td>

          {/* AMOUNT */}
          <td className="p-4 text-gray-700 font-semibold">
            ₹{order.totalAmount}
          </td>

          {/* LOCATION + FLAG */}
          <td className="p-4">
            <div className="flex items-center gap-2">
              <img
                src={`https://flagcdn.com/24x18/${getCountryCode(
                  order.User?.location
                )}.png`}
                className="w-5 h-4 rounded"
                alt="flag"
              />
              <span className="text-gray-700">
                {order.User?.location || "Unknown"}
              </span>
            </div>
          </td>

          {/* STATUS BADGE */}
          <td className="p-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide
                ${
                  order.status === "pending"
                    ? "bg-yellow-100 text-yellow-800"
                    : order.status === "processing"
                    ? "bg-blue-100 text-blue-800"
                    : order.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : order.status === "cancelled"
                    ? "bg-red-100 text-red-800"
                    : "bg-gray-100 text-gray-700"
                }`}
            >
              {order.status.toUpperCase()}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

  );
}
