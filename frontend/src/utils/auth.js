// Client-side token management (localStorage)
export function setToken(token) {
  if (typeof window !== "undefined" && token) {
    localStorage.setItem("auth_token", token);
    localStorage.setItem("token", token); // 👈 backward compatibility
  }
}

export function getToken() {
  if (typeof window !== "undefined") {
    // read from either key
    return localStorage.getItem("auth_token") || localStorage.getItem("token");
  }
  return null;
}

export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("token");
  }
}

export function isLoggedIn() {
  return !!getToken();
}

// Server-side token management (cookies)
export function getTokenFromCookie(cookieString) {
  if (!cookieString) return null;

  const cookies = cookieString.split(";").reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = value;
    return acc;
  }, {});

  return cookies.auth_token || null;
}

// Parse JWT safely
export function parseJwt(token) {
  try {
    if (!token) return null;

    // Remove "Bearer " prefix if it exists
    const cleanToken = token.startsWith("Bearer ") ? token.slice(7) : token;
    const parts = cleanToken.split(".");
    if (parts.length !== 3) return null;

    // Decode payload safely
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );

    const parsed = JSON.parse(jsonPayload);

    // Check expiration if exists
    if (parsed.exp && parsed.exp < Date.now() / 1000) {
      console.warn("JWT expired");
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("JWT parsing failed:", error);
    return null;
  }
}

// Admin check
export function isAdmin() {
  const token = getToken();
  if (!token) return false;
  const payload = parseJwt(token);
  return payload?.role === "admin";
}
