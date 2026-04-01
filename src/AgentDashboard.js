function AgentDashboard({ orders, deliverOrder, agentId, logout }) {
  // ✅ Only show orders assigned to THIS agent
  const myOrders = orders.filter(o => o.assigned_agent_id === agentId);

  const pending = myOrders.filter(o => o.status !== "delivered");
  const delivered = myOrders.filter(o => o.status === "delivered");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center max-w-4xl mx-auto mb-8">
        <div>
          <h1 className="text-3xl font-bold text-blue-800">📦 Agent Dashboard</h1>
          <p className="text-blue-500 text-sm mt-1">Your assigned deliveries</p>
        </div>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm"
        >
          Logout
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-4 max-w-4xl mx-auto mb-8">
        <div className="bg-blue-500 text-white p-4 rounded-xl shadow text-center">
          <h2 className="text-2xl font-bold">{myOrders.length}</h2>
          <p className="text-sm">Total Assigned</p>
        </div>
        <div className="bg-yellow-500 text-white p-4 rounded-xl shadow text-center">
          <h2 className="text-2xl font-bold">{pending.length}</h2>
          <p className="text-sm">Pending</p>
        </div>
        <div className="bg-green-500 text-white p-4 rounded-xl shadow text-center">
          <h2 className="text-2xl font-bold">{delivered.length}</h2>
          <p className="text-sm">Delivered</p>
        </div>
      </div>

      {/* PENDING ORDERS */}
      <div className="max-w-4xl mx-auto mb-8">
        <h2 className="text-xl font-bold text-gray-700 mb-4">🕐 Pending Deliveries</h2>

        {pending.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl shadow text-center text-gray-500">
            No pending deliveries 🎉
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pending.map(order => (
              <div key={order.id} className="bg-white p-5 rounded-2xl shadow hover:shadow-lg transition">
                <h3 className="text-lg font-bold mb-1">{order.customer_name}</h3>
                <p className="text-gray-500 text-sm">📍 {order.address}</p>
                <p className="text-gray-500 text-sm mt-1">
                  🌐 {order.latitude}, {order.longitude}
                </p>
                <span className="inline-block mt-2 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                  {order.status}
                </span>
                <button
                  onClick={() => deliverOrder(order.id)}
                  className="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold"
                >
                  Mark as Delivered ✅
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DELIVERED ORDERS */}
      {delivered.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-700 mb-4">✅ Completed Deliveries</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {delivered.map(order => (
              <div key={order.id} className="bg-white p-5 rounded-2xl shadow opacity-70">
                <h3 className="text-lg font-bold mb-1">{order.customer_name}</h3>
                <p className="text-gray-500 text-sm">📍 {order.address}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                  Delivered ✅
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default AgentDashboard;