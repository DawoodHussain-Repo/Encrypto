import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { ChatProvider } from "./context/ChatContext";
import { LoginPage, RegisterPage, ChatPage } from "./pages";

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { loggedInUser, isRestoring } = useAuth();

  if (isRestoring) {
    return (
      <div className="min-h-screen bg-[#030508] flex items-center justify-center">
        <div className="text-white/50">Loading...</div>
      </div>
    );
  }

  if (!loggedInUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Auth route wrapper (redirect to chat if already logged in)
const AuthRoute = ({ children }) => {
  const { loggedInUser, isRestoring } = useAuth();

  if (isRestoring) {
    return (
      <div className="min-h-screen bg-[#030508] flex items-center justify-center">
        <div className="text-white/50">Loading...</div>
      </div>
    );
  }

  if (loggedInUser) {
    return <Navigate to="/chat" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <AuthRoute>
            <LoginPage />
          </AuthRoute>
        }
      />
      <Route
        path="/register"
        element={
          <AuthRoute>
            <RegisterPage />
          </AuthRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <SocketProvider>
              <ChatProvider>
                <ChatPage />
              </ChatProvider>
            </SocketProvider>
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
