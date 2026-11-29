import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";

import api, {
  authApi,
  saveTokens,
  clearTokens,
} from "../api/backendApi";


const AuthContext = createContext();


export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);


  // CHECK EXISTING SESSION

  const checkAuthStatus = useCallback(async () => {
    try {
      const accessToken =
        sessionStorage.getItem("access_token");

      const refreshToken =
        sessionStorage.getItem("refresh_token");

      if (!accessToken && !refreshToken) {
        setUser(null);
        return;
      }

      const response = await api.get("/auth/me/");

      setUser(response.data);

    } catch (error) {
      clearTokens();
      setUser(null);

    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
    };

    window.addEventListener("auth:logout", handleLogout);

    checkAuthStatus();

    return () => {
      window.removeEventListener(
        "auth:logout",
        handleLogout
      );
    };
  }, [checkAuthStatus]);


  // LOGIN

  const login = async (username, password) => {

    try {
      const response = await authApi.post(
        "/auth/login/",
        {
          username,
          password,
        }
      );

      saveTokens(response.data);

      const userResponse = await api.get("/auth/me/");

      setUser(userResponse.data);

      return {
        success: true,
      };

    } catch (error) {
      clearTokens();

      return {
        success: false,

        message:
          error.response?.data?.detail ||
          "Login failed. Please try again.",
      };
    }
  };


  // LOGOUT

  const logout = async () => {

    const refreshToken =
      sessionStorage.getItem("refresh_token");

    clearTokens();
    setUser(null);

    try {
      if (refreshToken) {
        await authApi.post("/auth/logout/", {
          refresh: refreshToken,
        });
      }

    } catch (error) {
      console.error("Logout API failed:", error);
    }
  };


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,

        isAuthenticated: Boolean(user),

        // Compatibility with existing Header
        isPasswordEnabled: true,

        login,
        logout,
        checkAuthStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => useContext(AuthContext);