import axios from "axios";
import { useState } from "react";

function Login({ setUser, setRole, setAgentId }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/login", { email, password });

      console.log("LOGIN RESPONSE:", res.data);

      const { token, role, id } = res.data;

      if (!token || !role) {
        alert("❌ Server error: missing token or role. Check console.");
        setLoading(false);
        return;
      }

      // ✅ Save everything to localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("agentId", id || "");

      // ✅ Update state → triggers App.js to re-render dashboard
      setRole(role);
      setAgentId(id || null);
      setUser(token);

    } catch (err) {
      console.log("LOGIN ERROR:", err);
      const msg = err.response?.data || err.message;
      alert("Login failed ❌ " + msg);
    }

    setLoading(false);
  };

  // Allow login with Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter") login();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-96">

        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🚚</div>
          <h2 className="text-2xl font-bold text-gray-800">Delivery System</h2>
          <p className="text-gray-500 text-sm mt-1">Login to continue</p>
        </div>

        <input
          className="w-full p-3 border rounded-lg mb-3 outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <input
          type="password"
          className="w-full p-3 border rounded-lg mb-5 outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          onClick={login}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50 transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

      </div>
    </div>
  );
}

export default Login;