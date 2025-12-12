// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedProfile = localStorage.getItem("detail");
    return storedProfile ? JSON.parse(storedProfile) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(false); // Set to false as data is already loaded

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedProfile = localStorage.getItem("detail");

    if (storedToken && storedProfile) {
      setToken(storedToken);
      setUser(JSON.parse(storedProfile));
    }
    setLoading(false); // FINISH LOADING after checking localStorage
  }, []);

  const login = ({ token, profile, data }) => {
    setToken(token);
    setUser(profile);
    localStorage.setItem("token", token);
    localStorage.setItem("detail", JSON.stringify(data));
    localStorage.setItem("data", JSON.stringify(profile));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
