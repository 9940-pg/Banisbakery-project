import React, { useEffect, useState } from "react";
import { getToken } from "../../utils/auth";

/* -----------------------------------------------------
   NORMALIZE ALL POSSIBLE LOCATION NAMES
------------------------------------------------------*/
const COUNTRY_MAP = {
  india: { code: "in", name: "India" },
  ind: { code: "in", name: "India" },

  dubai: { code: "ae", name: "Dubai" },
  uae: { code: "ae", name: "UAE" },
  unitedarabemirates: { code: "ae", name: "UAE" },
  emirates: { code: "ae", name: "UAE" },

  usa: { code: "us", name: "USA" },
  unitedstates: { code: "us", name: "USA" },
  america: { code: "us", name: "USA" },
  us: { code: "us", name: "USA" },

  uk: { code: "gb", name: "UK" },
  england: { code: "gb", name: "UK" },
  britain: { code: "gb", name: "UK" },

  canada: { code: "ca", name: "Canada" },
  ca: { code: "ca", name: "Canada" },

  saudiarabia: { code: "sa", name: "Saudi Arabia" },
  saudi: { code: "sa", name: "Saudi Arabia" },
  ksa: { code: "sa", name: "Saudi Arabia" },

  germany: { code: "de", name: "Germany" },
  france: { code: "fr", name: "France" },
};

/* -----------------------------------------------------
   FORMAT LOCATION → FLAG + DISPLAY NAME
------------------------------------------------------*/
function getLocationData(rawLocation) {
  if (!rawLocation) return { code: "ae", name: "UAE" }; // default

  const normalized = rawLocation.toLowerCase().trim().replace(/\s+/g, "");

  return COUNTRY_MAP[normalized] || {
    code: "ae", // fallback
    name: rawLocation.trim(),
  };
}

/* -----------------------------------------------------
   FORMAT CURRENCY
------------------------------------------------------*/
function formatCurrency(amount) {
  return `Dhs ${Number(amount || 0).toFixed(2)}`;
}

/* -----------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------*/
export default function OrdersTable({ orders: ordersProp, onSelectOrder = () => {} }) {
  const [orders, setOrders] = useState(ordersProp || []);
  const [loading, setLoading] = useState(!ordersProp);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sortBy, setSortBy] = useState("");

  /* -----------------------------------------------------
     FETCH ORDERS (only when orders are NOT passed)
  ------------------------------------------------------*/
  useEffect(() => {
    if (ordersProp) return;

    const fetchOrders = async () => {
      const token = getToken();
      if (!token) {
        setError("No token found");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("http://127.0.0.1:8080/api/orders/admin/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        setOrders(data?.data?.recentOrders || []);
      } catch (err) {
        setError("Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [ordersProp]);

  if (loading) return <div>Loading orders...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!orders.length) return <div>No orders found.</div>;

  /* -----------------------------------------------------
     FILTERING
  ------------------------------------------------------*/
  let filteredOrders = orders.filter((order) => {
    const q = search.toLowerCase();

    const locRaw = order.User?.location || "";
    const locNorm = locRaw.toLowerCase().trim().replace(/\s+/g, "");

    const matchesSearch =
      order.orderNumber.toString().includes(q) ||
      order.User?.firstName?.toLowerCase().includes(q) ||
      order.User?.lastName?.toLowerCase().includes(q) ||
      order.status.toLowerCase().includes(q) ||
      locNorm.includes(q);

    const matchesStatus = statusFilter ? order.status === statusFilter : true;

    const matchesLocation = locationFilter
      ? COUNTRY_MAP[locNorm]?.name === locationFilter
      : true;

    const date = new Date(order.createdAt);
    const matchesDateFrom = dateFrom ? date >= new Date(dateFrom) : true;
    const matchesDateTo = dateTo ? date <= new Date(dateTo) : true;

    const matchesMin = minAmount ? order.totalAmount >= Number(minAmount) : true;
    const matchesMax = maxAmount ? order.totalAmount <= Number(maxAmount) : true;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesLocation &&
      matchesDateFrom &&
      matchesDateTo &&
      matchesMin &&
      matchesMax
    );
  });

  /* -----------------------------------------------------
     SORTING
  ------------------------------------------------------*/
  if (sortBy === "date_desc") filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (sortBy === "date_asc") filteredOrders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (sortBy === "amount_desc") filteredOrders.sort((a, b) => b.totalAmount - a.totalAmount);
  if (sortBy === "amount_asc") filteredOrders.sort((a, b) => a.totalAmount - b.totalAmount);
  if (sortBy === "status") filteredOrders.sort((a, b) => a.status.localeCompare(b.status));

  /* -----------------------------------------------------
     LOCATION FILTER OPTIONS (unique country names)
  ------------------------------------------------------*/
  const UNIQUE_LOCATIONS = [...new Set(Object.values(COUNTRY_MAP).map((c) => c.name))];

  /* -----------------------------------------------------
     RENDER
  ------------------------------------------------------*/
  return (
    <div className="space-y-4">

      {/* FILTER ROW */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4 bg-white p-4 rounded-lg shadow">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 border rounded-lg"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="p-2 border rounded-lg"
        >
          <option value="">Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>

        {/* UNIQUE LOCATION LIST */}
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="p-2 border rounded-lg"
        >
          <option value="">Location</option>
          {UNIQUE_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="p-2 border rounded-lg" />

        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="p-2 border rounded-lg" />

        <input type="number" placeholder="Min Dhs" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} className="p-2 border rounded-lg" />

        <input type="number" placeholder="Max Dhs" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} className="p-2 border rounded-lg" />

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="p-2 border rounded-lg">
          <option value="">Sort</option>
          <option value="date_desc">Date (new → old)</option>
          <option value="date_asc">Date (old → new)</option>
          <option value="amount_desc">Amount (high → low)</option>
          <option value="amount_asc">Amount (low → high)</option>
          <option value="status">Status</option>
        </select>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl shadow-sm border border-gray-200">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Location</th>
              <th className="p-4">Status</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((o) => {
              const loc = getLocationData(o.User?.location);

              return (
                <tr key={o.orderNumber} className="hover:bg-gray-100 cursor-pointer" onClick={() => onSelectOrder(o.orderNumber)}>
                  <td className="p-4">{o.orderNumber}</td>

                  <td className="p-4">
                    {o.User ? `${o.User.firstName} ${o.User.lastName}` : "Unknown"}
                  </td>

                  <td className="p-4 font-semibold">{formatCurrency(o.totalAmount)}</td>

                  <td className="p-4 flex items-center gap-2">
                    <img src={`https://flagcdn.com/24x18/${loc.code}.png`} className="w-5 h-4" />
                    {loc.name}
                  </td>

                  <td className="p-4 capitalize">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        o.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : o.status === "confirmed"
                          ? "bg-blue-100 text-blue-800"
                          : o.status === "delivered"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
