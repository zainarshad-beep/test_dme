// import React from "react";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from '../context/AuthContext';

const LogOut = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    // Clear the token from localStorage
    localStorage.removeItem("token");

    // Show a success toast
    toast.success("Logged out successfully!");

    // Redirect to the login page
    navigate("/");
  }, [navigate]);
  return (
    <div className="min-h-screen flex justify-center items-center">
      <h2 className="text-2xl" onClick={logout}>Logging out...</h2>
    </div>
  );
};

export default LogOut;
