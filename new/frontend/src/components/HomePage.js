import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserTie, FaUserGraduate, FaShieldAlt, FaSignInAlt, FaUserPlus, FaArrowLeft } from "react-icons/fa"; 
import "./HomePage.css"; 

const HomePage = () => {
  const navigate = useNavigate();
  const [showHodOptions, setShowHodOptions] = useState(false);

  return (
    <div className="home-page-container">
      {!showHodOptions ? (
        <>
          {/* Title */}
          <h1 className="title">WELCOME TO DIGITAL NOTICE BOARD</h1>

          {/* Role Selection Buttons */}
          <div className="role-buttons">
            <button className="role-button" onClick={() => setShowHodOptions(true)}>
              <FaUserTie className="icon" /> HOD
            </button>
            <button className="role-button" onClick={() => navigate("/student-dashboard")}>
              <FaUserGraduate className="icon" /> STUDENT
            </button>
            <button className="role-button" onClick={() => navigate("/admin-dashboard")}>
              <FaShieldAlt className="icon" /> ADMIN
            </button>
          </div>
        </>
      ) : (
        <>
          {/* HOD Options Section */}
          <h2 className="faculty-title">HOD</h2>
          <div className="hod-options">
            <button className="role-button" onClick={() => navigate('/faculty-login')}>
              <FaSignInAlt className="icon" /> Login
            </button>
            <button className="role-button" onClick={() => navigate('/faculty-signup')}>
              <FaUserPlus className="icon" /> Sign Up
            </button>
            <button className="role-button" onClick={() => setShowHodOptions(false)}>
              <FaArrowLeft className="icon" /> Go Back
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default HomePage;