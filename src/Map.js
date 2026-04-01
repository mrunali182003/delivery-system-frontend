import { useEffect } from "react";

// ✅ Leaflet map with pins for each order
function Map({ orders }) {
  const validOrders = orders.filter(o => o.latitude && o.longitude);

  useEffect(() => {
    // Dynamically load Leaflet CSS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    // Dynamically load Leaflet JS
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => initMap();
    document.head.appendChild(script);

    return () => {
      // Cleanup
      document.head.removeChild(link);
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (window.L && validOrders.length > 0) {
      initMap();
    }
  }, [orders]);

  const initMap = () => {
    const L = window.L;
    if (!L || validOrders.length === 0) return;

    // Remove existing map if any
    const container = document.getElementById("order-map");
    if (!container) return;
    if (container._leaflet_id) {
      container._leaflet_id = null;
      container.innerHTML = "";
    }

    // Center on first order
    const first = validOrders[0];
    const map = L.map("order-map").setView([first.latitude, first.longitude], 13);

    // OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors"
    }).addTo(map);

    // Add pin for each order
    validOrders.forEach(order => {
      const color = order.status === "delivered" ? "green" : "orange";

      const icon = L.divIcon({
        className: "",
        html: `
          <div style="
            background: ${color};
            color: white;
            border-radius: 50% 50% 50% 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            transform: rotate(-45deg);
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          ">
            <span style="transform: rotate(45deg)">
              ${order.status === "delivered" ? "✅" : "📦"}
            </span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      L.marker([order.latitude, order.longitude], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; min-width: 150px;">
            <strong>👤 ${order.customer_name}</strong><br/>
            📍 ${order.address}<br/>
            📦 Status: <b style="color:${color}">${order.status}</b><br/>
            🚚 Agent: ${order.agent_name || "Unassigned"}
          </div>
        `);
    });

    // Fit map to show all markers
    if (validOrders.length > 1) {
      const bounds = L.latLngBounds(validOrders.map(o => [o.latitude, o.longitude]));
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  };

  if (validOrders.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow text-center text-gray-400">
        🗺️ No orders with location data yet. Create an order to see it on the map!
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-2xl shadow">
      <h2 className="text-xl font-semibold mb-4 text-gray-700">
        🗺️ Order Locations
        <span className="ml-3 text-sm font-normal text-gray-400">
          ({validOrders.length} order{validOrders.length > 1 ? "s" : ""})
        </span>
      </h2>

      {/* Legend */}
      <div className="flex gap-4 mb-3 text-sm">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-orange-400 inline-block"></span> Assigned
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Delivered
        </span>
      </div>

      {/* Map container */}
      <div
        id="order-map"
        style={{ height: "400px", borderRadius: "12px", zIndex: 0 }}
      />
    </div>
  );
}

export default Map;