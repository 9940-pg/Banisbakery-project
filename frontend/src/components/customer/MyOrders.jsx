import React, { useEffect, useState } from "react";
import { backendUrl } from "../../utils/backendUrl";
import { getToken } from "../../utils/auth";
import Swal from "sweetalert2";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all orders for logged-in customer
  const fetchOrders = async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/orders`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data?.success) {
        setOrders(data.data?.orders || []);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Cancel an order
  const cancelOrder = async (orderId) => {
    const token = getToken();
    if (!token) return;

    const confirm = await Swal.fire({
      title: "Cancel this order?",
      text: "You won't be able to undo this action!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, cancel it!",
      cancelButtonText: "No, keep it",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${backendUrl}/api/orders/${orderId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data?.success) {
        Swal.fire("Cancelled!", "Your order has been cancelled.", "success");
        fetchOrders(); // refresh the table
      } else {
        Swal.fire("Error", data.message || "Failed to cancel order", "error");
      }
    } catch (err) {
      console.error("Cancel error:", err);
      Swal.fire("Error", "Network error while cancelling order", "error");
    }
  };

  // Update order status (e.g. mark as delivered)
  const updateOrder = async (orderId) => {
    const token = getToken();
    if (!token) return;

    const { value: newStatus } = await Swal.fire({
      title: "Update Order Status",
      input: "select",
      inputOptions: {
        pending: "Pending",
        processing: "Processing",
        completed: "Completed",
        cancelled: "Cancelled",
      },
      inputPlaceholder: "Select new status",
      showCancelButton: true,
    });

    if (!newStatus) return;

    try {
      const res = await fetch(`${backendUrl}/api/orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (data?.success) {
        Swal.fire("Updated!", "Order status has been updated.", "success");
        fetchOrders();
      } else {
        Swal.fire("Error", data.message || "Failed to update order", "error");
      }
    } catch (err) {
      console.error("Update error:", err);
      Swal.fire("Error", "Network error while updating order", "error");
    }
  };

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">My Orders</h1>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-gray-500">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-6 py-4">{order.orderNumber}</td>
                    <td className="px-6 py-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">${order.totalAmount}</td>
                    <td className="px-6 py-4 capitalize">{order.status}</td>
                    <td className="px-6 py-4 space-x-2">
       <button
  onClick={() => (window.location.href = `/customer/order/${order.id}`)}
  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
>
  View
</button>


                      {order.status === "pending" && (
                        <>
                          <button
                            className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                            onClick={() => updateOrder(order.id)}
                          >
                            Update
                          </button>
                          <button
                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                            onClick={() => cancelOrder(order.id)}
                          >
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
    </section>
  );
}
