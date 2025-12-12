import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoCloudUploadOutline, IoPersonCircle } from "react-icons/io5";
import { FiEye, FiEyeOff } from "react-icons/fi";
import useGetDoctorById from "../Services/Doctors/useGetDoctorById";
import useUpdateDoctor from "../Services/Doctors/useUpdateDoctor";
import { BASE_URL } from "../config/config";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import Loader from "../Components/Loader";

const EditDoctor = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const navigate = useNavigate();
  const { id } = useParams();
  const [initialValues, setInitialValues] = useState(null);

  const { mutate, isLoading } = useUpdateDoctor();
  const { data: doctor, isLoading: isFetching } = useGetDoctorById(id);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  // ✅ Validation schema
  const emailRegex = /^(?!.*\.\.)(?!.*\.[A-Za-z]{2,}\.[A-Za-z]{2,}$)[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

  const validationSchema = Yup.object({
    first_name: Yup.string()
      .matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, "First name must contain only letters and single spaces")
      .required("First name is required"),
    last_name: Yup.string()
      .matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, "Last name must contain only letters and single spaces")
      .required("Last name is required"),
    email: Yup.string()
      .matches(emailRegex, "Invalid email format")
      .required("Email is required"),
    phone_number: Yup.string().required("Phone number is required"),
    password: Yup.string()
      .min(8, "Password must be at least 8 characters long")
      .matches(/[0-9]/, "Password must contain at least one number")
      .matches(/[!@#$%^&*(),.?":{}|<>]/, "Password must contain at least one special character"),
    confirm_password: Yup.string().when("password", {
      is: (val) => val && val.length > 0,
      then: (schema) =>
        schema
          .required("Confirm password is required")
          .oneOf([Yup.ref("password")], "Passwords must match"),
    }),
  });

  const formik = useFormik({
    initialValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone_number: "",
      password: "",
      confirm_password: "",
      is_active: true,
      is_staff: false,
      is_superuser: false,
      user_type: "doctor",
      profile_picture: null,
    },
    validationSchema,
    onSubmit: (values) => {
      if (!initialValues) return;

      // Compare with initial values
      const isSame = Object.keys(values).every((key) => {
        if (key === "profile_picture") {
          return !(values[key] instanceof File);
        }
        if (key === "confirm_password") return true; // ignore confirm_password in comparison
        return values[key] === initialValues[key];
      });

      if (isSame) {
        toast.error("No changes detected to update");
        return;
      }

      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== null && value !== "") {
          if (key === "profile_picture") {
            if (value instanceof File) {
              formData.append(key, value);
            }
          } else {
            formData.append(key, value);
          }
        }
      });

      mutate({ id, formData });
    },
  });

  useEffect(() => {
    if (doctor) {
      const populatedData = {
        first_name: doctor.first_name || "",
        last_name: doctor.last_name || "",
        email: doctor.email || "",
        phone_number: doctor.phone_number || "",
        password: "",
        confirm_password: "",
        is_active: doctor.is_active,
        is_staff: doctor.is_staff,
        is_superuser: doctor.is_superuser,
        user_type: doctor.user_type || "doctor",
        profile_picture: doctor?.profile_picture,
      };

      formik.setValues(populatedData);
      setInitialValues(populatedData);

      setPreviewImage(
        doctor?.profile_picture
          ? `${BASE_URL}${doctor?.profile_picture.replace(/^\/media/, "")}`
          : null
      );
    }
  }, [doctor]);

  // Handle input restrictions
  const handleNameChange = (e) => {
    const { name, value } = e.target;
    const lettersOnly = value.replace(/[0-9]/g, "");
    const noStartingSpace = lettersOnly.replace(/^\s+/g, "");
    formik.setFieldValue(name, noStartingSpace);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      formik.setFieldValue("profile_picture", file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handlePhoneChange = (value) => {
    formik.setFieldValue("phone_number", value);
  };

  if (isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className=""><Loader /></p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="">
        <div className="mx-auto px-4 py-6 sm:px-6 lg:px-[3rem]">
          <h1 className="text-2xl font-bold text-gray-900">Update Practice / Clinic</h1>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <form onSubmit={formik.handleSubmit} className="p-6 space-y-6">
            {/* Profile Picture */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Picture
              </label>
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-32 h-32 rounded-full object-cover border-2 border-gray-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-300">
                      <IoPersonCircle className="text-gray-400 text-4xl" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <label className="flex flex-col items-center justify-center w-full h-32 px-4 transition border-2 border-dashed rounded-md cursor-pointer border-gray-300 hover:border-blue-400">
                    <span className="flex items-center space-x-2">
                      <IoCloudUploadOutline className="text-blue-500 text-xl" />
                      <span className="font-medium text-blue-600">
                        Drop an image here, or{" "}
                        <span className="text-blue-500 underline">browse</span>
                      </span>
                    </span>
                    <span className="text-xs text-gray-500 mt-2">
                      PNG, JPG up to 5MB
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* First & Last Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="first_name"
                  value={formik.values.first_name}
                  onChange={handleNameChange}
                  onBlur={formik.handleBlur}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
                {formik.touched.first_name && formik.errors.first_name && (
                  <div className="text-red-500 text-sm mt-1">{formik.errors.first_name}</div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="last_name"
                  value={formik.values.last_name}
                  onChange={handleNameChange}
                  onBlur={formik.handleBlur}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
                {formik.touched.last_name && formik.errors.last_name && (
                  <div className="text-red-500 text-sm mt-1">{formik.errors.last_name}</div>
                )}
              </div>
            </div>

            {/* Email & Phone */}
            <div className="flex gap-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
                {formik.touched.email && formik.errors.email && (
                  <div className="text-red-500 text-sm mt-1">{formik.errors.email}</div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <PhoneInput
                  country={"us"}
                  value={formik.values.phone_number}
                  onChange={handlePhoneChange}
                  onBlur={() => formik.setFieldTouched("phone_number", true)}
                  inputClass="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  containerClass="phone-input-container"
                  inputStyle={{ width: "100%", height: "48px" }}
                />
                {formik.touched.phone_number && formik.errors.phone_number && (
                  <div className="text-red-500 text-sm mt-1">{formik.errors.phone_number}</div>
                )}
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="flex gap-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter new password "
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-5 flex items-center text-gray-500"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {formik.touched.password && formik.errors.password && (
                  <div className="text-red-500 text-sm mt-1">{formik.errors.password}</div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirm_password"
                    value={formik.values.confirm_password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Re-enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-5 flex items-center text-gray-500"
                  >
                    {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {formik.touched.confirm_password && formik.errors.confirm_password && (
                  <div className="text-red-500 text-sm mt-1">
                    {formik.errors.confirm_password}
                  </div>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    detail?.is_admin
                      ? `/admin/doctors`
                      : `/superadmin/doctors`
                  )
                } className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700"
              >
                {isLoading ? "Updating..." : "Update Practice / Clinic"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditDoctor;
