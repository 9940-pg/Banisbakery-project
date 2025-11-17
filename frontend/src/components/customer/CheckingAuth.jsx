import { useEffect, useState } from 'react';
import { isAdmin, getToken, parseJwt } from '../../utils/auth';

export default function CheckingAuth() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = getToken();
    // console.log('Client-side token:', token);

    if (!token) {
      console.log('No token found, redirecting to login');
      window.location.href = '/customer/login';
      return;
    }

    const payload = parseJwt(token);
    // console.log('Client-side payload:', payload);

    if (!payload || payload.role !== 'customer') {
      console.log('Not customer or invalid token, redirecting to login');
      window.location.href = '/customer/login';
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
    return null;
  }

  return (
    <></>
  );
}
