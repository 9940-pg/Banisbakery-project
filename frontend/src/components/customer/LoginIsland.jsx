import React, { useState } from "react";
import { backendUrl } from "../../utils/backendUrl";
import { setToken } from "../../utils/auth";
import Swal from "sweetalert2";

export default function LoginIsland() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        data = { message: "Invalid server response" };
      }

      if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: data.message || "Invalid email or password",
          toast: true,
          position: "top",
          timer: 2000,
          showConfirmButton: false,
        });
        setLoading(false);
        return;
      }

      // ✅ Save token and user info to localStorage
      const token = data.token || data.data?.token; // support both response formats
      if (token) {
        setToken(token);
      }

      localStorage.setItem("userid", data.user?.id);
      localStorage.setItem("useremail", data.user?.email);
      localStorage.setItem("userfirstName", data.user?.firstName || "");
      localStorage.setItem("userlastName", data.user?.lastName || "");
      localStorage.setItem("userphone", data.user?.phone || "");

      Swal.fire({
        icon: "success",
        title: `Welcome ${data.user?.firstName || ""}! 👋`,
        text: "Redirecting to dashboard...",
        toast: true,
        position: "top",
        timer: 2000,
        showConfirmButton: false,
      });

      // ✅ Redirect directly to dashboard
      setTimeout(() => {
        window.location.replace("/customer");
      }, 2000);
    } catch (err) {
      console.error("Login Error:", err);
      Swal.fire({
        icon: "error",
        title: "Network Error",
        text: "Please check your internet connection or backend link.",
        position: "top",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-800 font-medium mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
          />
        </div>

        <div>
          <label className="block text-gray-800 font-medium mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
          />
        </div>

        <button
          type="submit"
          className="mt-6 w-full bg-primarycolor text-white py-3 rounded-full font-medium hover:bg-tertiarycolor transition duration-300"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Don’t have an account?{" "}
        <a
          href="/customer/register"
          className="text-primarycolor font-medium hover:underline"
        >
          Register here
        </a>
      </p>
    </>
  );
}
