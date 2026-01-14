import { createContext, useContext, useState, useEffect } from "react";
import { apiClient } from "../services/api";
import { getPrivateKey, storePrivateKey } from "../utils/db";
import { generateIdentityKey, exportKey } from "../utils/crypto";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);

  // Restore session on page reload
  useEffect(() => {
    const restoreSession = async () => {
      const savedUsername = localStorage.getItem("loggedInUsername");
      if (savedUsername) {
        try {
          const privateKey = await getPrivateKey(savedUsername);
          if (privateKey) {
            const res = await apiClient.get(`/user/${savedUsername}/key`);
            setLoggedInUser({
              username: savedUsername,
              publicKey: res.data.publicKey,
            });
          } else {
            localStorage.removeItem("loggedInUsername");
          }
        } catch {
          localStorage.removeItem("loggedInUsername");
        }
      }
      setIsRestoring(false);
    };

    restoreSession();
  }, []);

  const register = async (username, password) => {
    setIsLoading(true);
    try {
      const keyPair = await generateIdentityKey();
      await storePrivateKey(username, keyPair.privateKey);

      const publicKeyJwk = await exportKey(keyPair.publicKey);
      const publicKeyJson = JSON.stringify(publicKeyJwk);

      const response = await apiClient.post("/api/auth/register", {
        username,
        password,
        publicKey: publicKeyJson,
      });

      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Registration failed",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username, password) => {
    setIsLoading(true);
    try {
      const res = await apiClient.post("/api/auth/login", {
        username,
        password,
      });

      const storedKey = await getPrivateKey(username);
      if (!storedKey) {
        return {
          success: false,
          error: "This device does not have the Private Key for this user.",
        };
      }

      setLoggedInUser(res.data);
      localStorage.setItem("loggedInUsername", res.data.username);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Invalid Credentials",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setLoggedInUser(null);
    localStorage.removeItem("loggedInUsername");
  };

  return (
    <AuthContext.Provider
      value={{
        loggedInUser,
        isLoading,
        isRestoring,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
