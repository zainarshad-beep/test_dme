import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAddAdmin from "../Services/AdminInSuperAdmin/useAddAdminInSuperAdmin";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import toast from "react-hot-toast";

const AddNewAdmin = () => {
  const [isActive, setIsActive] = useState(true);
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { addNewAdmin, isLoading } = useAddAdmin();

  // Format phone number as (XXX) XXX-XXXX
  const formatPhoneNumber = (value) => {
    if (!value) return value;

    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;

    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(
      3,
      6
    )}-${phoneNumber.slice(6, 10)}`;
  };

  // Handle phone number input changes
  const handlePhoneChange = (e) => {
    const formattedPhoneNumber = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, phone_number: formattedPhoneNumber });

    // Validate the raw numbers (without formatting)
    const rawPhone = e.target.value.replace(/[^\d]/g, "");
    const error = validateField("phone_number", rawPhone);
    setErrors({ ...errors, phone_number: error });
  };

  const handleToggleActive = () => setIsActive(!isActive);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type and size
      if (!file.type.match("image.*")) {
        setErrors({
          ...errors,
          profile_picture: "Only image files are allowed (JPEG, PNG)",
        });
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setErrors({
          ...errors,
          profile_picture: "File size must be less than 2MB",
        });
        return;
      }
      setSelectedFile(file);
      setFileName(file.name);
      setErrors({ ...errors, profile_picture: undefined });
    }
  };

  const validateField = (name, value) => {
    let error = "";

    switch (name) {
      case "first_name":
      case "last_name":
        if (!value.trim()) {
          error = "This field is required";
        } else if (value.startsWith(" ")) {
          error = "Cannot start with a space";
        } else if (value.length < 2) {
          error = "Must be at least 2 characters";
        }
        break;
      case "email":
        if (!value) {
          error = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = "Please enter a valid email address";
        }
        break;
      case "phone_number":
        const phoneDigits = value.replace(/[^\d]/g, "");
        if (!phoneDigits) {
          error = "Phone number is required";
        }
        break;
      case "password":
        if (!value) {
          error = "Password is required";
        } else if (value.length < 8) {
          error = "Password must be at least 8 characters";
        }
        break;
      default:
        break;
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // For phone number, use the special handler
    if (name === "phone_number") {
      handlePhoneChange(e);
      return;
    }

    // Validate the field
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });

    // Update form data
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    // Check each field
    Object.keys(formData).forEach((field) => {
      const value =
        field === "phone_number"
          ? formData.phone_number.replace(/[^\d]/g, "")
          : formData[field];
      const error = validateField(field, value);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    const payload = new FormData();
    payload.append("first_name", formData.first_name.trim());
    payload.append("last_name", formData.last_name.trim());
    payload.append("email", formData.email);
    // Strip formatting from phone number before sending
    payload.append("phone_number", formData.phone_number.replace(/[^\d]/g, ""));

    payload.append("password", formData.password);
    payload.append("is_active", isActive);
    payload.append("is_staff", true);

    if (selectedFile) {
      payload.append("profile_picture", selectedFile);
    }

    addNewAdmin(payload, {
      onSuccess: () => {
        navigate("/superadmin/admin");
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message || "Failed to add admin");
      },
    });
  };

  return (
    <div className="w-full p-8 ">
      <h2 className="text-2xl font-semibold mb-2">Create new Admin</h2>
      <p className="text-sm text-gray-500 mb-6">Admins &gt; Create new Admin</p>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Upload Box */}
        <div className="border-2 border-dashed border-indigo-300 rounded-md p-6 text-center mb-8">
          <label className="cursor-pointer block">
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            <div className="flex flex-col items-center space-y-2">
              {selectedFile ? (
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="Profile Preview"
                  className="w-24 h-24 object-cover rounded-full border-2 border-indigo-500"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg
                    className="w-12 h-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    ></path>
                  </svg>
                </div>
              )}
              <p className="text-gray-600 mt-2">
                {selectedFile ? "Photo selected" : "No photo selected"}
              </p>
              <p className="text-xs text-gray-500">
                {selectedFile
                  ? "Click to change photo"
                  : "Click to upload photo"}{" "}
                (JPEG/PNG, max 2MB)
              </p>
              {fileName && <p className="text-sm text-green-600">{fileName}</p>}
              {errors.profile_picture && (
                <p className="text-sm text-red-500">{errors.profile_picture}</p>
              )}
            </div>
          </label>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              First Name*
            </label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              onBlur={(e) => {
                const error = validateField("first_name", e.target.value);
                setErrors({ ...errors, first_name: error });
              }}
              className={`w-full border ${
                errors.first_name ? "border-red-500" : "border-gray-300"
              } rounded-md p-3`}
            />
            {errors.first_name && (
              <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
            )}
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              Last Name*
            </label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              onBlur={(e) => {
                const error = validateField("last_name", e.target.value);
                setErrors({ ...errors, last_name: error });
              }}
              className={`w-full border ${
                errors.last_name ? "border-red-500" : "border-gray-300"
              } rounded-md p-3`}
            />
            {errors.last_name && (
              <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
            )}
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              Email Address*
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={(e) => {
                const error = validateField("email", e.target.value);
                setErrors({ ...errors, email: error });
              }}
              className={`w-full border ${
                errors.email ? "border-red-500" : "border-gray-300"
              } rounded-md p-3`}
              required
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              Phone Number*
            </label>
            <PhoneInput
              country={"us"} // you can set to 'pk' or 'ae' or detect based on region
              value={formData.phone_number}
              onChange={(value, data, event, formattedValue) => {
                setFormData({ ...formData, phone_number: value });

                const phoneDigits = value.replace(/[^\d]/g, "");
                const error = validateField("phone_number", phoneDigits);
                setErrors({ ...errors, phone_number: error });
              }}
              onBlur={() => {
                const phoneDigits = formData.phone_number.replace(/[^\d]/g, "");
                const error = validateField("phone_number", phoneDigits);
                setErrors({ ...errors, phone_number: error });
              }}
              inputProps={{
                name,
                required: true,
                className:
                  "border w-full p-3 pl-12 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500",
              }}
              inputStyle={{ width: "100%" }}
            />
            {errors.phone_number && (
              <p className="text-red-500 text-xs mt-1">{errors.phone_number}</p>
            )}
          </div>

          <div>
            <label className="text-sm text-gray-600 block mb-1">
              Password*
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={(e) => {
                  const error = validateField("password", e.target.value);
                  setErrors({ ...errors, password: error });
                }}
                placeholder="Enter password (min 8 characters)"
                className={`w-full border ${
                  errors.password ? "border-red-500" : "border-gray-300"
                } rounded-md p-3 pr-10`}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <FaEyeSlash className="h-5 w-5 text-gray-500" />
                ) : (
                  <FaEye className="h-5 w-5 text-gray-500" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>
          <div className="space-y-4">
            <div className="flex items-start flex-col">
              <span className="text-sm text-gray-600">Status</span>
              <label className="flex items-center justify-start cursor-pointer gap-5 h-14">
                {isActive ? "Active" : "Inactive"}
                <div>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={handleToggleActive}
                    className="sr-only peer"
                  />
                  <div
                    className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                      isActive ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`absolute top-[2px] left-[2px] bg-white w-5 h-5 rounded-full shadow transform transition-transform duration-300 ${
                        isActive ? "translate-x-5" : ""
                      }`}
                    ></div>
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate("/superadmin/admin")}
            className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className={`px-8 py-2 text-white rounded-md transition-colors ${
              isLoading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isLoading ? "Adding..." : "Add Admin"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddNewAdmin;
