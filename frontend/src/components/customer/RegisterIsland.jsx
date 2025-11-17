import React, { useState } from "react";
import { backendUrl } from "../../utils/backendUrl";
import { setToken } from "../../utils/auth";
import Swal from "sweetalert2";

export default function RegisterIsland() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Registration failed");

     // After successful registration:
setToken(data.token); // save token

Swal.fire({
  icon: "success",
  title: "Registration successful!",
  text: "Redirecting to dashboard...",
  toast: true,
  position: "top",
  timer: 2000,
  showConfirmButton: false,
});

// Redirect directly to dashboard
setTimeout(() => {
  window.location.replace("/customer"); // this loads dashboard immediately
}, 2000);

    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message,
        toast: true,
        position: "top",
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        name="firstName"
        value={formData.firstName}
        onChange={handleChange}
        type="text"
        placeholder="First Name"
        required
        className="w-full px-4 py-2 border rounded-full"
      />
      <input
        name="lastName"
        value={formData.lastName}
        onChange={handleChange}
        type="text"
        placeholder="Last Name"
        required
        className="w-full px-4 py-2 border rounded-full"
      />
      <input
        name="email"
        value={formData.email}
        onChange={handleChange}
        type="email"
        placeholder="Email"
        required
        className="w-full px-4 py-2 border rounded-full"
      />
      <input
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        type="text"
        placeholder="Phone"
        className="w-full px-4 py-2 border rounded-full"
      />
      <input
        name="password"
        value={formData.password}
        onChange={handleChange}
        type="password"
        placeholder="Password"
        required
        className="w-full px-4 py-2 border rounded-full"
      />

      <button
        type="submit"
        className="w-full bg-primarycolor text-white py-2 rounded-full"
        disabled={loading}
      >
        {loading ? "Registering..." : "Register"}
      </button>
    </form>
  );
}
