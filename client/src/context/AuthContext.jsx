
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("tracebench_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData, token) => {
    localStorage.setItem("tracebench_user", JSON.stringify(userData));
    localStorage.setItem("tracebench_token", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("tracebench_user");
    localStorage.removeItem("tracebench_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
