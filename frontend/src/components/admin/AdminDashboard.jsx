import React, { useState } from "react";
import OrdersTable from "./OrdersTable";


export default function AdminDashboard() {
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(null);

  const handleSelectOrder = (orderNumber) => {
    setSelectedOrderNumber(orderNumber);
  };

  const closeModal = () => {
    setSelectedOrderNumber(null);
  };

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

        {/* Orders Table */}
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-2xl font-semibold mb-4">Recent Orders</h2>
          <OrdersTable onSelectOrder={handleSelectOrder} />
        </div>

        {/* Order Details Drawer */}
        {selectedOrderNumber && (
          <>
            <div
              className="fixed inset-0 bg-black/30 z-40"
              onClick={closeModal}
            ></div>

            <div className="fixed right-0 top-0 h-full w-[75vw] bg-white shadow-2xl z-50">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between">
                <h2 className="text-xl font-bold">Order Details</h2>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  ✕
                </button>
              </div>

              <div className="h-[calc(100%-73px)] overflow-auto">
                <OrderDetailsModal
                  orderNumber={selectedOrderNumber}
                  onClose={closeModal}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
