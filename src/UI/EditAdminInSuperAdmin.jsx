import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useGetSingleAdmin from "../Services/AdminInSuperAdmin/useGetSingleAdmin";
import useEditAdmin from "../Services/AdminInSuperAdmin/useEditAdminInSuperAdmin";
import toast from "react-hot-toast";
import Loader from "../Components/Loader";
import { FaUserCircle, FaEye, FaEyeSlash } from "react-icons/fa";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const EditAdminInSuperAdmin = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isActive, setIsActive] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isPhotoRemoved, setIsPhotoRemoved] = useState(false);

  const {
    admin,
    isLoading: isFetching,
    isError: fetchError,
  } = useGetSingleAdmin(id);
  const { editAdminDetails, isLoading: isUpdating } = useEditAdmin();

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

  useEffect(() => {
    if (admin && !initialDataLoaded) {
      // Format existing phone number if it exists
      let formattedPhone = "";
      if (admin.phone_number) {
        const rawPhone = admin.phone_number.replace(/[^\d]/g, "");
        formattedPhone = formatPhoneNumber(rawPhone);
      }

      setFormData({
        first_name: admin.first_name || "",
        last_name: admin.last_name || "",
        email: admin.email || "",
        phone_number: formattedPhone,
        password: "",
      });
      setIsActive(admin.is_active);

      const profilePic = admin.profile_picture;
      if (profilePic) {
        setFileName(profilePic.split("/").pop() || "current_photo.jpg");
      }
      setInitialDataLoaded(true);
    }
  }, [admin, initialDataLoaded]);

  useEffect(() => {
    if (fetchError) {
      toast.error("Failed to fetch admin details");
    }
  }, [fetchError]);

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
          error = "Please enter a valid email";
        }
        break;

      case "phone_number":
        const phoneDigits = value.replace(/[^\d]/g, "");
        if (!phoneDigits) {
          error = "Phone number is required";
        } else if (phoneDigits.length !== 10) {
          error = "Phone number must be 10 digits";
        }
        break;

      case "password":
        if (value && value.length < 8) {
          error = "Password must be at least 8 characters";
        }
        break;

      default:
        break;
    }

    return error;
  };

  const handleToggleActive = () => setIsActive(!isActive);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.match("image.*")) {
        setErrors({
          ...errors,
          profile_picture: "Only image files are allowed",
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

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setFileName("");
    setIsPhotoRemoved(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(formData).forEach((field) => {
      if (field === "password" && !formData.password) return;

      const error = validateField(
        field,
        field === "phone_number"
          ? formData.phone_number.replace(/[^\d]/g, "")
          : formData[field]
      );
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    // ✅ Check profile picture requirement
    if (!selectedFile && isPhotoRemoved) {
      newErrors.profile_picture = "Profile picture is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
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
    if (formData.password) {
      payload.append("password", formData.password);
    }
    payload.append("is_active", isActive);
    payload.append("is_staff", true);

    // Handle profile picture
    if (selectedFile) {
      payload.append("profile_picture", selectedFile);
    }

    try {
      editAdminDetails(
        { id, updatedData: payload },
        {
          onSuccess: () => {
            // toast.success("Admin updated successfully");
            navigate("/superadmin/admin");
          },
          onError: (error) => {
            toast.error(error.message || "Failed to update admin");
          },
        }
      );
    } catch (error) {
      toast.error("An unexpected error occurred");
    }
  };

  if (isFetching) {
    return <Loader />;
  }

  if (fetchError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-4xl bg-white p-8 rounded-lg shadow-md text-center text-red-500">
          Failed to load admin details. Please try again.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full p-8 ">
      <h2 className="text-2xl font-semibold mb-2">Edit Admin</h2>
      <p className="text-sm text-gray-500 mb-6">Admins &gt; Edit Admin</p>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Profile Picture Upload */}
        <div className="border-2 border-dashed border-indigo-300 rounded-md p-6 text-center mb-8">
          <label className="cursor-pointer block">
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
              name="profile_picture"
            />
            <div className="flex flex-col items-center space-y-2">
              {selectedFile ? (
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="New profile preview"
                  className="w-24 h-24 rounded-full object-cover border-2 border-indigo-500"
                />
              ) : admin?.profile_picture && !isPhotoRemoved ? (
                <img
                  src={admin.profile_picture}
                  alt="Current profile"
                  className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/default-profile.png";
                  }}
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                  <FaUserCircle className="text-gray-400 text-5xl" />
                </div>
              )}

              <p className="text-gray-600 mt-2">
                {selectedFile
                  ? "New photo selected"
                  : admin?.profile_picture
                  ? "Current photo"
                  : "No photo selected"}
              </p>
              <p className="text-xs text-gray-500">
                Click to {selectedFile ? "change" : "upload"} photo (JPEG/PNG,
                max 2MB)
              </p>
              {fileName && <p className="text-sm text-green-600">{fileName}</p>}
              {errors.profile_picture && (
                <p className="text-sm text-red-500">{errors.profile_picture}</p>
              )}
            </div>
          </label>

          {(admin?.profile_picture || selectedFile) && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="mt-4 text-sm text-red-500 hover:text-red-700"
            >
              Remove photo
            </button>
          )}
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* First Name */}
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
              required
            />
            {errors.first_name && (
              <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
            )}
          </div>

          {/* Last Name */}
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
              required
            />
            {errors.last_name && (
              <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
            )}
          </div>

          {/* Email */}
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
              className={`p-3 w-full border ${
                errors.email ? "border-red-500" : "border-gray-300"
              } rounded-md`}
              required
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              Phone Number*
            </label>
            <PhoneInput
              country={"us"} // or "pk", "ae", etc.
              value={formData.phone_number}
              onChange={(value) => {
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

          {/* Status Toggle */}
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
            disabled={isUpdating}
            className={`px-8 py-2 text-white rounded-md transition-colors ${
              isUpdating
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isUpdating ? "Updating..." : "Update Admin"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditAdminInSuperAdmin;
