import axios from "axios";
import { useEffect, useState } from "react";
import AgentDashboard from "./AgentDashboard";
import Login from "./Login";
import Map from "./Map";

function App() {
  const [user, setUser] = useState(localStorage.getItem("token") || null);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const [agentId, setAgentId] = useState(localStorage.getItem("agentId") || null);

  const [orders, setOrders] = useState([]);
  const [geocoding, setGeocoding] = useState(false); // loading state for address lookup
  const [form, setForm] = useState({
    customer_name: "",
    address: "",
    latitude: "",
    longitude: ""
  });

  // 🔥 FETCH ORDERS
  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/orders", {
        headers: { Authorization: localStorage.getItem("token") }
      });
      setOrders(res.data);
    } catch (err) {
      console.log("Fetch orders error:", err);
    }
  };

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  // 🔐 If not logged in → show Login
  if (!user || !role) {
    return <Login setUser={setUser} setRole={setRole} setAgentId={setAgentId} />;
  }

  // 🔍 GEOCODE ADDRESS → LAT/LNG using OpenStreetMap Nominatim (FREE)
  const getCoordinates = async () => {
    if (!form.address.trim()) {
      alert("Please enter a delivery address first!");
      return;
    }

    setGeocoding(true);

    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/search`,
        {
          params: {
            q: form.address,
            format: "json",
            limit: 1
          },
          headers: {
            "Accept-Language": "en"
          }
        }
      );

      if (res.data.length === 0) {
        alert("❌ Address not found! Try a more specific address.\nExample: 'Kothrud, Pune, Maharashtra'");
        setGeocoding(false);
        return;
      }

      const { lat, lon, display_name } = res.data[0];

      setForm(prev => ({
        ...prev,
        latitude: parseFloat(lat).toFixed(6),
        longitude: parseFloat(lon).toFixed(6)
      }));

      alert(`✅ Address found!\n📍 ${display_name}\n\nLat: ${parseFloat(lat).toFixed(4)}, Lng: ${parseFloat(lon).toFixed(4)}`);

    } catch (err) {
      console.log("Geocoding error:", err);
      alert("❌ Could not find address. Check your internet connection and try again.");
    }

    setGeocoding(false);
  };

  // ➕ CREATE ORDER
  const handleSubmit = async () => {
    if (!form.customer_name || !form.address) {
      alert("Please enter customer name and delivery address!");
      return;
    }
    if (!form.latitude || !form.longitude) {
      alert("Please click '🔍 Find Location' to get coordinates for the address!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/create-order", {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude)
      }, {
        headers: { Authorization: localStorage.getItem("token") }
      });

      alert(`✅ Order created!\n🚚 Nearest agent assigned: ${res.data.agent?.name}`);
      setForm({ customer_name: "", address: "", latitude: "", longitude: "" });
      fetchOrders();
    } catch (err) {
      console.log("Create order error:", err);
      const msg = err.response?.data?.message || "Failed to create order";
      alert(`❌ ${msg}`);
    }
  };

  // ✅ DELIVER ORDER
  const deliverOrder = async (id) => {
    try {
      await axios.put(`http://localhost:5000/deliver-order/${id}`, {}, {
        headers: { Authorization: localStorage.getItem("token") }
      });
      fetchOrders();
    } catch (err) {
      console.log("Deliver order error:", err);
    }
  };

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.clear();
    setUser(null);
    setRole(null);
    setAgentId(null);
  };

  // 🟢 ADMIN DASHBOARD
  if (role === "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">

        {/* HEADER */}
        <div className="flex justify-between items-center max-w-6xl mx-auto mb-8">
          <h1 className="text-4xl font-bold text-gray-800">🚚 Admin Dashboard</h1>
          <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
            Logout
          </button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4 max-w-4xl mx-auto mb-8">
          <StatCard title="Total Orders" value={orders.length} color="bg-blue-500" />
          <StatCard title="Delivered" value={orders.filter(o => o.status === "delivered").length} color="bg-green-500" />
          <StatCard title="Pending" value={orders.filter(o => o.status !== "delivered").length} color="bg-yellow-500" />
        </div>

        {/* CREATE ORDER FORM */}
        <div className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow-lg mb-10">
          <h2 className="text-xl font-semibold mb-1">➕ Create New Order</h2>
          <p className="text-gray-400 text-sm mb-4">
            Enter the customer's delivery address — the nearest agent will be auto-assigned.
          </p>

          {/* Customer Name */}
          <label className="text-sm font-medium text-gray-600">Customer Name</label>
          <input
            className="w-full p-3 border rounded-lg mb-4 mt-1 outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="e.g. Rahul Sharma"
            value={form.customer_name}
            onChange={e => setForm({ ...form, customer_name: e.target.value })}
          />

          {/* Delivery Address */}
          <label className="text-sm font-medium text-gray-600">Customer's Delivery Address</label>
          <input
            className="w-full p-3 border rounded-lg mb-3 mt-1 outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="e.g. Kothrud, Pune, Maharashtra"
            value={form.address}
            onChange={e => setForm({
              ...form,
              address: e.target.value,
              latitude: "",   // reset coords when address changes
              longitude: ""
            })}
          />

          {/* 🔍 GEOCODE BUTTON */}
          <button
            onClick={getCoordinates}
            disabled={geocoding || !form.address.trim()}
            className="w-full mb-3 bg-indigo-500 text-white py-3 rounded-lg hover:bg-indigo-600 font-semibold disabled:opacity-50 flex items-center justify-center gap-2 transition"
          >
            {geocoding ? "⏳ Finding location..." : "🔍 Find Location from Address"}
          </button>

          {/* SHOW DETECTED COORDINATES */}
          {form.latitude && form.longitude ? (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
              ✅ Location found for this address!
              <p className="font-mono text-xs mt-1 text-green-600">
                Lat: {form.latitude} | Lng: {form.longitude}
              </p>
            </div>
          ) : (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
              ⚠️ Click "Find Location" after entering the address
            </div>
          )}

          {/* CREATE ORDER BUTTON */}
          <button
            onClick={handleSubmit}
            disabled={!form.latitude || !form.longitude}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold transition disabled:opacity-50"
          >
            🚀 Create Order & Assign Agent
          </button>
        </div>

        {/* MAP */}
        <div className="max-w-4xl mx-auto mb-10">
          <Map orders={orders} />
        </div>

        {/* ORDERS LIST */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-gray-700">📋 All Orders</h2>
          {orders.length === 0 ? (
            <p className="text-center text-gray-400 py-10">No orders yet. Create one above! ☝️</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {orders.map(order => (
                <div key={order.id} className="bg-white p-5 rounded-2xl shadow hover:shadow-xl transition">

                  {/* STATUS BADGE */}
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    order.status === "delivered"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {order.status === "delivered" ? "✅ Delivered" : "⏳ Assigned"}
                  </span>

                  <h3 className="text-lg font-bold mt-3 mb-1">👤 {order.customer_name}</h3>
                  <p className="text-gray-500 text-sm">📍 {order.address}</p>
                  <p className="text-gray-500 text-sm mt-1">
                    🚚 Agent: <span className="font-semibold text-blue-600">{order.agent_name || "Unassigned"}</span>
                  </p>

                  {order.status !== "delivered" ? (
                    <button
                      onClick={() => deliverOrder(order.id)}
                      className="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold"
                    >
                      Mark Delivered ✅
                    </button>
                  ) : (
                    <p className="mt-4 text-green-600 font-bold text-center">Delivered ✅</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    );
  }

  // 🔵 AGENT DASHBOARD
  return (
    <AgentDashboard
      orders={orders}
      deliverOrder={deliverOrder}
      agentId={Number(agentId)}
      logout={logout}
    />
  );
}

const StatCard = ({ title, value, color }) => (
  <div className={`${color} text-white p-4 rounded-xl shadow text-center`}>
    <h2 className="text-2xl font-bold">{value}</h2>
    <p className="text-sm">{title}</p>
  </div>
);

export default App;