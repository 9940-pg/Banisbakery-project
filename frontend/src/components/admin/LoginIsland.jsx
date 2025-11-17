import React, { useState } from 'react';
import { backendUrl } from '../../utils/backendUrl';
import { setToken } from '../../utils/auth';
import Swal from 'sweetalert2';


export default function LoginIsland() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: data.message || 'Invalid email or password!',
          toast: true,
          position: 'top',
          timer: 2000,
          showConfirmButton: false,
        });
        setLoading(false);
        return;
      }

      // ✅ Save token
      setToken(data.token);

      Swal.fire({
        icon: 'success',
        title: 'Login Successful!',
        text: 'Redirecting to admin dashboard...',
        toast: true,
        position: 'top',
        timer: 1500,
        showConfirmButton: false,
      });

      // Redirect admin
      setTimeout(() => {
        if (data.user.role === 'admin') {
          window.location.href = '/admin';
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: 'You are not authorized to access admin panel.',
          });
        }
      }, 1500);

    } catch (err) {
      console.error('Network error:', err);
      Swal.fire({
        icon: 'error',
        title: 'Network Error',
        text: 'Unable to connect to server. Please try again later.',
        toast: true,
        position: 'top',
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-6">
        <label htmlFor="email" className="block text-gray-800 font-medium mb-2">Email</label>
        <input
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
          required
        />
      </div>

      <div className="mb-0">
        <label htmlFor="password" className="block text-gray-800 font-medium mb-2">Password</label>
        <input
          value={password}
          onChange={e => setPassword(e.target.value)}
          type="password"
          className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
          required
        />
      </div>

      <button
        type="submit"
        className="mt-6 w-full bg-primarycolor text-white py-3 rounded-full font-medium hover:bg-tertiarycolor transition duration-300"
        disabled={loading}
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}


