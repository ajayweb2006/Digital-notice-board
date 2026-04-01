import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "./FacultySignupLogin.css";

const FacultySignupLogin = ({ isLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });

  const navigate = useNavigate();

  const validateForm = () => {
    let emailError = "";
    let passwordError = "";

    if (!email.includes("@") || email.trim() === "") {
      emailError = "Please enter a valid email address.";
    }

    if (password.length < 6) {
      passwordError = "Password must be at least 6 characters.";
    }

    setErrors({ email: emailError, password: passwordError });
    return !emailError && !passwordError;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const url = isLogin
      ? "http://localhost:5001/api/auth/login" // Use localhost if testing on same machine
      : "http://localhost:5001/api/auth/signup";

    setIsLoading(true);
    setMessage("");

    try {
      const requestData = isLogin
        ? { email, password }
        : { email, password, role: "faculty" };

      const response = await axios.post(url, requestData);

      setMessage(isLogin ? "Login successful!" : "Signup successful!");

      if (isLogin) {
        localStorage.setItem("token", response.data.token); // Save token for authentication
        navigate("/faculty-dashboard");
      }
    } catch (err) {
      setMessage("Error: " + (err.response?.data?.message || "Something went wrong"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-container">
        <h1>HOD Portal</h1>
        <h2>{isLogin ? "HOD Login" : "HOD Sign Up"}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {errors.email && <small className="error-text">{errors.email}</small>}

          <div className="password-container">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
              👁
            </span>
          </div>
          {errors.password && <small className="error-text">{errors.password}</small>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Loading..." : isLogin ? "Login" : "Sign Up"}
          </button>
          <button
            type="button"
            className="back-button"
            onClick={() => navigate("/")}
            style={{
              marginTop: "10px",
              backgroundColor: "#ccc",
              color: "#333",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              padding: "10px",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            <FaArrowLeft style={{ marginRight: "8px" }} /> Back to Home
          </button>
          {message && <p className="response-message">{message}</p>}
        </form>
      </div>
    </div>
  );
};

export default FacultySignupLogin;