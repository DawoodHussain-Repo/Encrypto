import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Input, Button } from "../components/common";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      alert("Please enter username and password");
      return;
    }

    const result = await login(username, password);
    if (result.success) {
      navigate("/chat");
    } else {
      alert(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#030508] via-[#0a0d14] to-[#030508] text-white flex items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-6 md:mb-8">
          <div className="w-14 h-14 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 rounded-2xl bg-linear-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Shield className="w-7 h-7 md:w-8 md:h-8 text-white" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">
            CipherChat
          </h1>
          <p className="text-white/40 text-sm mt-1">Secure Messaging</p>
        </div>

        {/* Card */}
        <div className="bg-[#0f131d]/80 backdrop-blur-xl border border-white/10 rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.6)]">
          <div className="text-center mb-6 md:mb-8">
            <h2 className="text-lg md:text-xl font-semibold">Welcome back</h2>
            <p className="text-white/50 text-sm mt-1">Sign in to continue</p>
          </div>

          <div className="space-y-4">
            <Input
              label="Username"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />

            <Button
              onClick={handleLogin}
              loading={isLoading}
              icon={Lock}
              className="w-full mt-2"
            >
              Sign in
            </Button>

            <button
              className="w-full text-sm text-white/50 hover:text-white transition py-2"
              onClick={() => navigate("/register")}
              disabled={isLoading}
            >
              Need an account? Register
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/20 text-xs mt-4 md:mt-6">
          Your private keys never leave your device
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
