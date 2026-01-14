import { createContext, useContext, useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import { SOCKET_URL } from "../services/api";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { loggedInUser } = useAuth();
  const socketRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (loggedInUser) {
      socketRef.current = io(SOCKET_URL, {
        transports: ["websocket"],
        secure: SOCKET_URL.startsWith("https"),
        reconnectionAttempts: 5,
      });

      socketRef.current.emit("join", loggedInUser.username);

      socketRef.current.on("connect", () => {
        setIsConnected(true);
      });

      socketRef.current.on("disconnect", () => {
        setIsConnected(false);
      });

      socketRef.current.on("user_list", (userList) => {
        setUsers(userList.filter((u) => u !== loggedInUser.username));
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
      };
    }
  }, [loggedInUser]);

  const emit = (event, data) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  };

  const on = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  };

  const off = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  };

  const logSecurityEvent = (
    eventType,
    details,
    severity = "INFO",
    targetUser = null
  ) => {
    if (socketRef.current) {
      socketRef.current.emit("security_event", {
        eventType,
        username: loggedInUser?.username,
        targetUser,
        details,
        severity,
      });
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        users,
        isConnected,
        emit,
        on,
        off,
        logSecurityEvent,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
