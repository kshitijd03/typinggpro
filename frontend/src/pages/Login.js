import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/App";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Login = () => {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, {
        login_id: loginId,
        password: password,
      });

      const { token, user_name, is_admin } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('userName', user_name);
      localStorage.setItem('isAdmin', is_admin);
      localStorage.setItem('loginId', loginId);

      if (is_admin) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div 
        className="p-8 rounded-lg shadow-xl w-full max-w-md border-2 border-blue-200 bg-white"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-700 mb-2 drop-shadow-sm">TypingTest Pro</h1>
          <p className="text-gray-800 font-medium">By CNC Infotech Skill Development Pvt. Ltd.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="loginId" className="text-gray-800 font-semibold">
              Login ID
            </Label>
            <Input
              id="loginId"
              data-testid="login-id-input"
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
              className="w-full border-blue-300 focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter your login ID"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-800 font-semibold">
              Password
            </Label>
            <Input
              id="password"
              data-testid="password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border-blue-300 focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <div data-testid="error-message" className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <Button
            data-testid="login-button"
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Private Access Only</p>
        </div>
      </div>
    </div>
  );
};

export default Login;