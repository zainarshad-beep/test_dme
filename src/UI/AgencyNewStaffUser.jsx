import React, { useEffect, useState } from "react";
import avatar from "../assets/Images/demi_image.jpg";
import arrowDown from "../assets/Images/downArrowProfile.png";
import notifiIcon from "../assets/Images/Notification_icon.png";
import { FaAngleRight } from "react-icons/fa6";
import UploadIcon from "../assets/Images/uploadFileIcon.svg";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import Loader from "../Components/Loader";
import { BASE_URL } from "../config/config";
import PhoneInput from "react-phone-input-2";
import useAddAgencyStaffUser from "../Services/AgencyStaffUser/useAddAgencyStaffUser";
import useUpdateAgencyStaffUser from "../Services/AgencyStaffUser/useUpdateAgencyStaffUser";
import useGetAgencyStaffUserById from "../Services/AgencyStaffUser/useGetAgencyStaffUserById";

const AgencyNewStaffUser = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    mobile_number: "",
    email: "",
    State: false, // default
    profileFile: null,
  });

  const [errors, setErrors] = useState({});
  const [staffProfile, setStaffProfile] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams(); // edit mode if ID exists
  const isEditMode = Boolean(id);

  const {
    mutate: AddStaffUSer,
    isLoading,
    isError,
    error,
  } = useAddAgencyStaffUser((newStaffUser) => {
    queryClient.setQueryData("agencystaffuser", (oldStaffUser = []) => [
      newStaffUser,
      ...oldStaffUser,
    ]);
    toast.success("Staff User added successfully!");
    detail?.is_dfc && navigate("/agency/agency-staff-user");
  });

  const {
    mutate: updateStaffUser,
    isLoading: isUpdating,
  } = useUpdateAgencyStaffUser(id, () => {
    queryClient.invalidateQueries(["agencystaffuser"]);
    toast.success("Staff User updated successfully!");
    navigate("/agency/agency-staff-user");
  });

  const {
    data: staffUserData,
    isLoading: isFetching,
  } = useGetAgencyStaffUserById(id, {
    enabled: isEditMode,
  });

  useEffect(() => {
    if (staffUserData && isEditMode) {
      const [firstName = "", lastName = ""] = staffUserData.name
        ? staffUserData.name.split(" ")
        : ["", ""];

      setFormData({
        firstName,
        lastName,
        mobile_number: staffUserData.mobile_number || "",
        email: staffUserData.email || "",
        State: staffUserData.is_active || false,
        profileFile: staffUserData.photo || null,
      });

      if (staffUserData.photo) {
        setStaffProfile(`${BASE_URL}${staffUserData.photo}`);
      }
    }
  }, [staffUserData, isEditMode]);

  const handleToggleState = () => {
    setFormData((prev) => ({
      ...prev,
      State: !prev.State,
    }));
    setErrors((prev) => ({ ...prev, State: undefined }));
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value.trim(),
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];

    if (file) {
      setFormData({
        ...formData,
        [type]: file,
      });
      if (type === "profileFile") {
        setStaffProfile(URL.createObjectURL(file));
        // Clear the error for license file
        setErrors((prev) => ({ ...prev, profileFile: undefined }));
      }
    }
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!formData.firstName) newErrors.firstName = "First name is required.";
    if (!formData.lastName) newErrors.lastName = "Last name is required.";
    if (!formData.mobile_number) {
      newErrors.mobile_number = "Mobile number is required.";
    } else if (formData.mobile_number.length > 15) {
      newErrors.mobile_number = "Mobile number must be 15 digits or fewer.";
    }
    if (!formData.email) newErrors.email = "Email is required.";
    else if (!emailRegex.test(formData.email))
      newErrors.email = "Enter a valid email address.";
    // if (!formData.State) newErrors.State = "State is required.";
    // Only validate profile photo if NOT in edit mode
    if (!isEditMode && !formData.profileFile) {
      newErrors.profileFile = "Profile is required.";
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length === 0) {
      const payload = new FormData();
      //   payload.append("first_name", formData.firstName);
      //   payload.append("last_name", formData.lastName);
      payload.append("name", `${formData.firstName} ${formData.lastName}`);
      payload.append("email", formData.email);
      payload.append("mobile_number", formData.mobile_number);
      payload.append("is_active", formData.State);
      if (formData.profileFile instanceof File) {
        payload.append("photo", formData.profileFile);
      }

      isEditMode ? updateStaffUser(payload) : AddStaffUSer(payload);
    } else {
      setErrors(validationErrors);
    }
  };
  const renderInput = (type, name, placeholder) => (
    <div>
      <label htmlFor={name} className="block text-sm text-gray-600 mb-1">
        {placeholder}
      </label>
      <input
        className="border p-3 rounded-md w-full"
        type={type}
        name={name}
        placeholder={placeholder}
        value={formData[name]}
        onChange={handleChange}
        maxLength={name === "mobile_number" ? 15 : undefined} // limit to 15
      />
      {errors[name] && (
        <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
      )}
    </div>
  );

  const renderPhoneInput = ({ label, name }) => (
    <div className="mb-4 w-full max-w-2xl">
      <label htmlFor={name} className="block text-sm text-gray-600 mb-1">
        {label}
      </label>
      <PhoneInput
        country={"us"}
        inputProps={{
          name,
          required: true,
          className:
            "border w-full p-3 pl-12 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500",
        }}
        value={formData[name]}
        name={name}
        placeholder={label}
        onChange={(value) => {
          setFormData((prev) => ({
            ...prev,
            [name]: value,
          }));
          setErrors((prev) => ({ ...prev, [name]: undefined }));
        }}
      />
      {errors[name] && (
        <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
      )}
    </div>
  );

  if (isFetching || isLoading || isUpdating) {
    return <Loader style="h-full" />;
  }
  if (isError)
    return (
      <div className="text-center text-red-500">Error: {error.message}</div>
    );

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8 mt-8">
      <div className="flex flex-col mb-9">
        <div className="font-semibold text-2xl mb-1">
          {" "}
          {isEditMode ? "Update Staff User" : "Create new Staff User"}
        </div>
        <div className="font-light text-sm text-[#111217]  flex justify-start items-center gap-1">
          Staff Users <FaAngleRight />{" "}
          {isEditMode ? "Update Staff User" : "Create new Staff User"}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="  w-full px-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
          <div className="mb-6">
            <p className="mb-2 font-medium">Profile</p>
            <div className="overflow-hidden flex flex-col items-center justify-center gap-2 border border-[#4755E5] border-dashed p-0 sm:p-5 rounded-md cursor-pointer h-32 relative">
              <input
                type="file"
                name="profileFile"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "profileFile")}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />

              {staffProfile ? (
                <img
                  src={staffProfile}
                  alt="Profile Preview"
                  className="h-[120px] rounded-md shadow-md"
                />
              ) : (
                <>
                  <img
                    className="w-[40px] h-[40px]"
                    src={UploadIcon}
                    alt="Upload"
                  />
                  <p className="text-sm text-center text-gray-500">
                    Drag & Drop or{" "}
                    <span className="text-blue-500">Choose File</span> to Upload
                  </p>
                  <p className="text-xs text-gray-400">
                    Supported formats: JPEG, PNG
                  </p>
                </>
              )}
            </div>
            {errors.profileFile && (
              <div className="text-red-500 text-sm">{errors.profileFile}</div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {renderInput("text", "firstName", "First Name")}
          {renderInput("text", "lastName", "Last Name")}
          {renderInput("text", "email", "Email Address")}
          {renderPhoneInput({
            label: "Mobile Number",
            name: "mobile_number",
          })}
          <div className="flex flex-col">
            <label className="mb-2 font-medium">State</label>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={formData.State === true}
                  onChange={handleToggleState}
                />
                <div
                  className={`w-11 h-7 relative rounded-full transition-colors duration-300 ${
                    formData.State === true ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`w-6 h-6 absolute top-[2px] bg-white rounded-full shadow transform transition-transform duration-300 ${
                      formData.State === true
                        ? "translate-x-[18px]"
                        : "translate-x-1"
                    }`}
                  />
                </div>
              </label>
              <span className="text-sm">{formData.State}</span>
            </div>
            {errors.State && (
              <p className="text-red-500 text-sm mt-1">{errors.State}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-5 mt-6">
          <button
            onClick={() => navigate("/agency/agency-staff-user")}
            type="button"
            className="px-5 py-3 rounded-md bg-gray-100 border"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || isUpdating}
            className="px-[30px] py-3 rounded-md bg-blue-500 text-white border"
          >
            {isLoading || isUpdating
              ? isEditMode
                ? "Updating..."
                : "Adding..."
              : isEditMode
              ? "Update"
              : "Add New Staff User"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AgencyNewStaffUser;
