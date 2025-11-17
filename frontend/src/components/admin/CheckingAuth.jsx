import { useEffect, useState } from 'react';
import { getToken, parseJwt } from '../../utils/auth';

export default function CheckingAuth() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = getToken();
    console.log('Client-side token:', token);

    if (!token) {
      console.log('No token found.');
      setIsLoading(false); // don't redirect immediately
      return;
    }

    let payload;
    try {
      payload = parseJwt(token);
      console.log('Client-side payload:', payload);
    } catch (err) {
      console.error('Failed to parse token:', err);
      setIsLoading(false);
      return;
    }

    if (!payload || payload.role !== 'admin') {
      console.log('Not admin or invalid token.');
      setIsLoading(false); // still don’t redirect immediately
      return;
    }

    setIsAuthorized(true);
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <section className="fixed top-0 right-0 bottom-0 left-0 flex items-center justify-center bg-white z-50">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-pulse text-xl font-bold">Checking authentication...</div>
        </div>
      </section>
    );
  }

  if (!isAuthorized) {
    // Optional: redirect after a short delay
    setTimeout(() => (window.location.href = '/admin/login'), 500);
    return null;
  }

  return <></>;
}
