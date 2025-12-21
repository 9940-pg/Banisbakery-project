import React, { useEffect, useState, useRef } from "react";
import { backendUrl } from "../../utils/backendUrl";
import { getToken } from "../../utils/auth";

export default function OrderDetails({ orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      console.error("No token found");
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/orders/${orderId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (data?.success) setOrder(data.data.order);
      } catch (err) {
        console.error("Error fetching order details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) return <p>Loading order details...</p>;
  if (!order) return <p>No order details found.</p>;

  const shipping = order.shippingAddress ? JSON.parse(order.shippingAddress) : {};
  const billing = order.billingAddress ? JSON.parse(order.billingAddress) : {};

  // 🖨️ Print invoice in A4 format
  const handlePrint = () => {
    const printContent = printRef.current.innerHTML;
    const win = window.open("", "_blank");
    win.document.write(`
      <html>
        <head>
          <title>Invoice #${order.orderNumber}</title>
          <style>
            @page {
              size: A4;
              margin: 20mm;
            }
            body {
              font-family: 'Segoe UI', Arial, sans-serif;
              margin: 0;
              padding: 0;
              color: #333;
              background: #fff;
            }
            .invoice {
              width: 100%;
              max-width: 800px;
              margin: auto;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #1e90ff;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            .header img {
              width: 110px;
              margin-bottom: 5px;
            }
            .header h1 {
              color: #1e90ff;
              font-size: 28px;
              margin: 5px 0;
            }
            .header p {
              margin: 2px 0;
              color: #666;
              font-size: 13px;
            }
            h2, h3 {
              color: #1e90ff;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ccc;
              padding: 8px;
              text-align: left;
              font-size: 13px;
            }
            th {
              background-color: #f5f9ff;
              color: #333;
            }
            .footer {
              text-align: center;
              font-size: 12px;
              color: #777;
              border-top: 1px solid #ccc;
              margin-top: 40px;
              padding-top: 10px;
            }
            @media print {
              button { display: none; }
              a { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="invoice">
            <div class="header">
              <img src="/logo-final.svg" alt="Banis Bakeries Logo" />
              <h1>Banis Bakeries</h1>
              <p>Delight in Every Bite 🍰</p>
              <p>Email: support@banisbakeries.ae | Phone: +971-55-123-4567</p>
              <p>Website: www.banisbakeries.ae</p>
            </div>
            ${printContent}
            <div class="footer">
              <p>Thank you for shopping with Banis Bakeries!</p>
              <p>This invoice was generated on ${new Date().toLocaleString()}.</p>
            </div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md" ref={printRef}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Order #{order.orderNumber}
          </h2>
          <p className="text-sm text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold ${
            order.status === "completed"
              ? "bg-green-100 text-green-700"
              : order.status === "pending"
              ? "bg-yellow-100 text-yellow-700"
              : order.status === "cancelled"
              ? "bg-red-100 text-red-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {order.status}
        </span>
      </div>

      {/* Summary */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Order Summary
          </h3>
          <ul className="text-gray-600 text-sm space-y-1">
            <li><strong>Subtotal:</strong> ${order.subtotal?.toFixed(2)}</li>
            <li><strong>Tax:</strong> ${order.taxAmount?.toFixed(2)}</li>
            <li><strong>Total:</strong> ${order.totalAmount?.toFixed(2)}</li>
            <li><strong>Payment:</strong> {order.paymentMethod} ({order.paymentStatus})</li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Delivery</h3>
          <ul className="text-gray-600 text-sm space-y-1">
            <li><strong>Date:</strong> {new Date(order.deliveryDate).toLocaleDateString()}</li>
            <li><strong>Time Slot:</strong> {order.deliveryTime}</li>
          </ul>
        </div>
      </div>

      {/* Shipping + Billing */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Shipping Address
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            {shipping.firstName} {shipping.lastName}<br />
            {shipping.address1}<br />
            {shipping.city}, {shipping.state}, {shipping.country}<br />
            Phone: {shipping.phone}
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Billing Address
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            {billing.firstName} {billing.lastName}<br />
            {billing.address1}<br />
            {billing.city}, {billing.state}, {billing.country}<br />
            Phone: {billing.phone}
          </p>
        </div>
      </div>

      {/* Items */}
      <h3 className="text-lg font-semibold text-gray-700 mb-2">
        Ordered Items
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full border divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-gray-600">Product</th>
              <th className="px-4 py-2 text-left font-semibold text-gray-600">Qty</th>
              <th className="px-4 py-2 text-left font-semibold text-gray-600">Price</th>
              <th className="px-4 py-2 text-left font-semibold text-gray-600">Subtotal</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {order.orderItems?.map((item, i) => (
              <tr key={i}>
                <td className="px-4 py-2 text-gray-700">{item.productName}</td>
                <td className="px-4 py-2">{item.quantity}</td>
                <td className="px-4 py-2">${item.productPrice}</td>
                <td className="px-4 py-2">
                  ${(item.productPrice * item.quantity).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap items-center gap-4 mt-6">
        <a
          href="/customer/my-orders"
          className="inline-block px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
        >
          ← Back to My Orders
        </a>
        <button
          onClick={handlePrint}
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
        >
          🧾 Print Invoice (A4)
        </button>
      </div>
    </div>
  );
}
