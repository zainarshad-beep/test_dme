import React, { useState } from "react";
import logo from "../assets/Images/logo.png";
import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiOutlineMail,
} from "react-icons/ai";
import { MdLockOutline } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../config/config";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { stringify } from "postcss";
import { useAuth } from "../context/AuthContext";

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .max(40, "Email cannot exceed 40 characters")
    .required("Email is required"),
  password: Yup.string().required("Password is required"),
});

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      if (loading) return; // prevent multiple submits
      setLoading(true);

      try {
        const trimmedValues = {
          email: values.email.trim(),
          password: values.password.trim(),
        };

        const response = await fetch(`${BASE_URL}login/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(trimmedValues),
        });

        // Log the response for debugging
        const data = await response.json();

        if (!response.ok) {
          // throw new Error("Login failed. Please check your credentials.");
          setLoading(false);

          toast.error("Login failed. Please check your credentials.");
        }

        // Adjust this based on the actual response structure
        const { token, id } = data; // Change this if the token is nested
        if (token) {
          login({ token, profile: data, data });
          toast.success("Login successfully!");
          if (data.is_admin) {
            navigate("/admin");
          } else if (data.is_dfc) {
            navigate("/agency");
          } else if (data.is_dme) {
            navigate("/dme");
          } else if (data.is_superadmin) {
            navigate("/superadmin");
          } else if (data.is_subdfc) {
            navigate("/subdfc");
          } else if (data.is_subdme) {
            navigate("/subdme");
          }
        } else {
          setLoading(false);
          toast.error(data?.message);
          // throw new Error(
          //   "Token not received. Please check the response format."
          // );
        }
      } catch (err) {
        setLoading(false);
        toast.error("Login failed. Please check your credentials.");
      }
    },
  });

  return (
    <div className="bg-blue-secondary min-h-screen flex flex-col justify-center items-center p-4">
      <div className="flex flex-col lg:flex-row justify-center items-center w-full max-w-6xl">
        {/* Logo Section */}
        <div className="lg:w-1/2 w-full flex justify-center mb-8 lg:mb-0">
          <img
            src={logo}
            alt="Benefits"
            className="lg:w-[70%] w-[90%] max-w-sm lg:max-w-none"
          />
        </div>

        {/* Form Section */}
        <div className="lg:w-1/2 w-full">
          <form
            onSubmit={formik.handleSubmit}
            className="bg-white p-6 lg:p-8 rounded-lg shadow-md mx-auto w-full max-w-md"
          >
            <h2 className="text-2xl font-sans font-bold mb-6 text-center">
              Log In
            </h2>

            {/* Email Field */}
            <div className="mb-6">
              <label htmlFor="email" className="block text-lg font-medium mb-2">
                Email
              </label>
              <div className="border p-4 flex items-center gap-2 rounded-lg">
                <AiOutlineMail className="text-2xl text-gray-500" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="outline-none w-full"
                  placeholder="Enter Email Address"
                  maxLength={50}
                  value={formik.values.email}
                  onChange={(e) =>
                    formik.setFieldValue("email", e.target.value.trim())
                  }
                  onBlur={formik.handleBlur}
                  aria-required="true"
                />
              </div>
              {formik.touched.email && formik.errors.email && (
                <div className="text-red-600 text-sm mt-2">
                  {formik.errors.email}
                </div>
              )}
            </div>

            {/* Password Field */}
            <div className="mb-6">
              <label
                htmlFor="password"
                className="block text-lg font-medium mb-2"
              >
                Password
              </label>
              <div className="border p-4 flex items-center gap-2 rounded-lg">
                <MdLockOutline className="text-2xl text-gray-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  className="outline-none w-full"
                  placeholder="Password"
                  maxLength={30}
                  value={formik.values.password}
                  onChange={(e) =>
                    formik.setFieldValue("password", e.target.value.trim())
                  }
                  onBlur={formik.handleBlur}
                  aria-required="true"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-500 hover:text-gray-700 focus:outline-none"
                >
                  {showPassword ? (
                    <AiOutlineEyeInvisible className="text-2xl" />
                  ) : (
                    <AiOutlineEye className="text-2xl" />
                  )}
                </button>
              </div>

              {formik.touched.password && formik.errors.password && (
                <div className="text-red-600 text-sm mt-2">
                  {formik.errors.password}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-secondary hover:bg-blue-600"
              } transition text-white py-3 rounded-lg font-bold`}
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
