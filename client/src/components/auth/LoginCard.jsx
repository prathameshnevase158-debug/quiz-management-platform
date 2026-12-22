import { useState } from "react";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

import AuthInput from "./AuthInput";
import { loginUser } from "../../services/authService";
import API from "../../services/api";

const LoginCard = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async () => {
    const email = window.prompt("Enter your account email");
    if (!email) return;
    try { const response = await API.post("/auth/forgot-password", { email });
      if (response.data.resetToken) {
        navigate(`/reset-password?token=${encodeURIComponent(response.data.resetToken)}`);
        toast.success("Development reset link generated.");
        return;
      }
      toast.success(response.data.message);
    } catch (error) { toast.error(error?.response?.data?.message || "Could not start password reset"); }
  };

  //////////////////////////////////////////////////////
  // Handle Input Change
  //////////////////////////////////////////////////////

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  //////////////////////////////////////////////////////
  // Handle Login
  //////////////////////////////////////////////////////

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim()) {
      toast.error("Email is required");
      return;
    }

    if (!formData.password.trim()) {
      toast.error("Password is required");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    try {
      setLoading(true);

      const data = await loginUser(formData);

      console.log("LOGIN RESPONSE:", data);

      //////////////////////////////////////////////////////
      // Validate Login Response
      //////////////////////////////////////////////////////

      if (!data?.token) {
        toast.error("Login token not received");
        return;
      }

      if (!data?.user) {
        toast.error("User information not received");
        return;
      }

      //////////////////////////////////////////////////////
      // Save Authentication Data
      //////////////////////////////////////////////////////

      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      //////////////////////////////////////////////////////
      // Get User Role
      //////////////////////////////////////////////////////

      const role = data.user.role;

      toast.success(
        data.message || "Login successful"
      );

      //////////////////////////////////////////////////////
      // Role Based Redirect
      //////////////////////////////////////////////////////

      if (role === "ADMIN") {
        navigate("/dashboard", {
          replace: true,
        });

        return;
      }

      if (role === "STUDENT") {
        navigate("/student", {
          replace: true,
        });

        return;
      }

      //////////////////////////////////////////////////////
      // Unknown Role
      //////////////////////////////////////////////////////

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      toast.error("Invalid user role");

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      console.error("LOGIN ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
          "Login Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="bg-white/90 backdrop-blur-md shadow-2xl rounded-3xl p-10 w-full max-w-md">

      {/* Header */}

      <h1 className="text-4xl font-bold text-center mb-2">
        Welcome Back
      </h1>

      <p className="text-center text-gray-500 mb-8">
        Quiz Management Platform
      </p>

      {/* Login Form */}

      <form onSubmit={handleSubmit}>

        {/* Email */}

        <AuthInput
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter Email"
          icon={<FaEnvelope />}
        />

        {/* Password */}

        <div className="mb-5">

          <label className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>

          <div className="flex items-center border border-gray-300 rounded-xl px-4 py-3 bg-white focus-within:ring-2 focus-within:ring-indigo-500">

            <span className="text-gray-400 mr-3">
              <FaLock />
            </span>

            <input
              className="w-full outline-none bg-transparent"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter Password"
              disabled={loading}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (prev) => !prev
                )
              }
              disabled={loading}
              className="text-gray-500 hover:text-indigo-600 transition disabled:opacity-50"
            >
              {showPassword ? (
                <FaEyeSlash size={18} />
              ) : (
                <FaEye size={18} />
              )}
            </button>

          </div>

        </div>

        <div className="flex justify-between items-center text-sm mb-5"><button type="button" onClick={handleForgotPassword} className="text-indigo-600 hover:underline">Forgot password?</button><Link to="/register" className="text-indigo-600 hover:underline">Create account</Link></div>

        {/* Login Button */}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 transition text-white py-3 rounded-xl font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading
            ? "Logging In..."
            : "Login"}
        </button>

      </form>

    </div>
  );
};

export default LoginCard;