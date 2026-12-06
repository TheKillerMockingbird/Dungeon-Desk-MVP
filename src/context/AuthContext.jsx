import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('dungeon-desk-user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('dungeon-desk-user');
      }
    }
    setLoading(false);
  }, []);

  const register = (username, password) => {
    const existing = JSON.parse(localStorage.getItem('dungeon-desk-users') || '[]');
    
    if (existing.some((u) => u.username === username)) {
      return { success: false, message: 'Username already taken' };
    }

    const newUser = { username, password };
    existing.push(newUser);
    localStorage.setItem('dungeon-desk-users', JSON.stringify(existing));

    const token = btoa(`${username}:${Date.now()}`); // mock JWT
    const userData = { username, token };
    localStorage.setItem('dungeon-desk-user', JSON.stringify(userData));
    setUser(userData);

    return { success: true };
  };

  const login = (username, password) => {
    const users = JSON.parse(localStorage.getItem('dungeon-desk-users') || '[]');
    const found = users.find((u) => u.username === username && u.password === password);

    if (!found) {
      return { success: false, message: 'Invalid username or password' };
    }

    const token = btoa(`${username}:${Date.now()}`);
    const userData = { username, token };
    localStorage.setItem('dungeon-desk-user', JSON.stringify(userData));
    setUser(userData);

    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem('dungeon-desk-user');
    setUser(null);
  };

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}