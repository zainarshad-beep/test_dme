import React, { useState, useEffect } from "react";
import avatar from "../assets/Images/demi_image.jpg";
import arrowDown from "../assets/Images/downArrowProfile.png";
import notifiIcon from "../assets/Images/Notification_icon.png";
import { FaAngleRight } from "react-icons/fa6";
import UploadIcon from "../assets/Images/uploadFileIcon.svg";
import useGetAllStatesCities from "../Services/useGetStateCities";
import useAddDMEUser from "../Services/useAddDMEUser";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import useGetSingleDMEUser from "../Services/useGetSingleDMEUser";
import useUpdateDMEUser from "../Services/useUpdateDMEUser";
import Loader from "../Components/Loader";
import PhoneInput from "react-phone-input-2";

const NewDMEUser = () => {
  const { stateCities, loading } = useGetAllStatesCities();
  const { mutate, isLoading, isError, error, isSuccess } = useAddDMEUser();
  const { updateMutate } = useUpdateDMEUser();

  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const { data: userData } = useGetSingleDMEUser(id, { enabled: isEditMode });
  const [errors, setErrors] = useState({});
  const [licensePreview, setLicensePreview] = useState(null);
  const [insurancePreview, setInsurancePreview] = useState(null);

  const [formData, setFormData] = useState({
    first_name: userData?.first_name || "", //first name
    last_name: userData?.last_name || "", // last name
    mobile_number: userData?.mobile_number || "", //mobile
    email: userData?.email || "", //email
    city: userData?.city || "", //city
    state: userData?.state || "", //state
    insurance_number: userData?.insurance_number || "", //buiness insurrence number
    license_number: userData?.license_number || "", //dme license number
    insurance_cover: userData?.insurance_cover || "", //insurrence cover number
    npi: userData?.npi || "", //insurrence policy  number
    pten_number: userData?.pten_number || "",
    license_file: null, // Always store File objects here
    insurance_file: null,
  });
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
            "border w-full p-2.5 pl-12 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500",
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
  useEffect(() => {
    if (userData) {
      setFormData({
        first_name: userData?.first_name || "",
        last_name: userData?.last_name || "",
        mobile_number: userData?.mobile_number || "",
        email: userData?.email || "",
        city: userData?.city || "",
        state: userData?.state || "",
        insurance_number: userData?.insurance_number || "", // FIXED
        license_number: userData?.license_number || "", // FIXED
        insurance_cover: userData?.insurance_cover || "", // FIXED
        npi: userData?.npi || "",
        pten_number: userData?.pten_number || "",
        license_file: userData.license_file,
        insurance_file: userData.insurance_file,
      });

      if (userData.license_file) setLicensePreview(userData.license_file);
      if (userData.insurance_file) setInsurancePreview(userData.insurance_file);
    }
  }, [userData]);

  const states = stateCities?.countries?.USA
    ? Object.keys(stateCities.countries.USA)
    : [];
  const selectedState = formData.state;
  const cities =
    selectedState && stateCities?.countries?.USA?.[selectedState]
      ? stateCities.countries.USA[selectedState]
      : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedData = { [name]: value };

    // Reset city when state changes
    if (name === "state") {
      updatedData = { ...updatedData, city: "" };
      setErrors((prev) => ({ ...prev, city: undefined }));
    }

    setFormData({
      ...formData,
      ...updatedData,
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
      if (type === "license_file") {
        setLicensePreview(URL.createObjectURL(file));
        setErrors((prev) => ({ ...prev, license_file: undefined }));
      } else if (type === "insurance_file") {
        setInsurancePreview(URL.createObjectURL(file));
        setErrors((prev) => ({ ...prev, insurance_file: undefined }));
      }
    }
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!formData.first_name) newErrors.first_name = "First name is required.";
    if (!formData.last_name) newErrors.last_name = "Last name is required.";
    if (!formData.mobile_number) {
      newErrors.mobile_number = "Mobile number is required.";
    } else if (formData.mobile_number.length > 15) {
      newErrors.mobile_number = "Mobile number cannot exceed 15 characters.";
    }
    if (!formData.email) newErrors.email = "Email is required.";
    else if (!emailRegex.test(formData.email))
      newErrors.email = "Enter a valid email address.";
    if (!formData.city) newErrors.city = "City is required.";
    if (!formData.state) newErrors.state = "State is required.";
    if (!formData.insurance_number)
      newErrors.insurance_number = "Business insurance number is required.";
    if (!formData.license_number)
      newErrors.license_number = "License number is required.";
    if (!formData.insurance_cover)
      newErrors.insurance_cover = "Insurance cover is required.";
    if (!formData.npi) newErrors.npi = "NPI is required.";
    if (!formData.pten_number)
      newErrors.pten_number = "P-ten number is required.";
    if (!formData.license_file)
      newErrors.license_file = "License document is required.";
    if (!formData.insurance_file)
      newErrors.insurance_file = "Insurance document is required.";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length === 0) {
      const formDataToSend = new FormData();

      if (isEditMode) {
        // Only send fields that changed
        const updatedFields = {};

        Object.entries(formData).forEach(([key, value]) => {
          const originalValue = userData?.[key];

          // Special handling for files (File object vs URL string in userData)
          if (key === "license_file" || key === "insurance_file") {
            if (value instanceof File) {
              formDataToSend.append(key, value);
            }
          } else if (value !== originalValue) {
            updatedFields[key] = value;
            formDataToSend.append(key, value);
          }
        });

        // Only proceed if there is something to update
        if (
          formDataToSend.has("license_file") ||
          formDataToSend.has("insurance_file") ||
          Object.keys(updatedFields).length > 0
        ) {
          updateMutate({ id, data: formDataToSend });
        } else {
          alert("No changes detected.");
        }
      } else {
        // For create mode, send everything
        Object.keys(formData).forEach((key) => {
          if (formData[key]) {
            formDataToSend.append(key, formData[key]);
          }
        });
        mutate(formDataToSend);
      }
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
        className="border w-full p-2.5 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        type={type}
        name={name}
        placeholder={placeholder}
        value={formData[name]}
        onChange={handleChange}
      />
      {errors[name] && (
        <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
      )}
    </div>
  );

  const renderSelect = (name, options) => (
    <div>
      <label htmlFor={name} className="block text-sm text-gray-600 mb-1">
        {name}
      </label>
      <select
        className="border p-3 rounded-md w-full"
        name={name}
        value={formData[name]}
        onChange={handleChange}
      >
        <option value="">
          Select {name.charAt(0).toUpperCase() + name.slice(1)}
        </option>
        {options.map((option, index) => (
          <option key={index} value={option}>
            {option}
          </option>
        ))}
      </select>
      {errors[name] && (
        <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
      )}
    </div>
  );

  // const cityOptions = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix"]; // Example options
  // const stateOptions = ["California", "Texas", "Florida", "New York", "Illinois"]; // Example options

  if (loading) {
    return <Loader style="h-full" />;
  }
  if (error) return <div>Error loading data: {error.message}</div>;

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8 ">
      <div className="flex justify-end items-start mt-6 mb-10 gap-4">
        {/* <div className="flex gap-5">
          <div className="flex items-center gap-2 bg-[#89898919] px-2 py-1 rounded-full">
            <img src={avatar} alt="User" className="w-10 h-10 rounded-full hidden sm:block" />
            <div className="flex items-center gap-1">
              <div>
                <p className="font-semibold text-sm sm:text-base text-[#111217]">
                  Mark Watson
                </p>
                <p className="text-xs text-[#898989] hidden sm:block">
                  @mark.watson
                </p>
              </div>
              <img src={arrowDown} alt="arrow down" className="w-2 h-1" />
            </div>
          </div>
          <img src={notifiIcon} alt="notification" className="w-12 h-12 hidden sm:block" />
        </div> */}
      </div>
      <div className="flex flex-col mb-9">
        <div className="font-semibold text-2xl mb-1">
          {isEditMode ? "Edit DME Agency" : "Create New DME Agency"}
        </div>

        <div className="font-light text-sm text-[#111217]  flex justify-start items-center gap-1">
          DME Agency <FaAngleRight />{" "}
          {isEditMode ? "Update DME Agency" : "Create New DME Agency"}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="  w-full rounded-lg shadow-sm border border-gray-100 px-5 py-5 my-5"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {renderInput("text", "first_name", "First Name")}
          {renderInput("text", "last_name", "Last Name")}
          {renderInput("text", "email", "Email Address")}
          {/* {renderInput("tel", "mobile_number", "Mobile Number")} */}
          {renderPhoneInput({
            label: "Mobile Number",
            name: "mobile_number",
          })}
          {renderInput("text", "pten_number", "PTEN Number")}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
          {renderSelect("state", states)}
          {renderSelect("city", cities)}
          {renderInput("text", "insurance_number", "Business EIN Number")}
          {renderInput("text", "license_number", "DME License Number")}
          {renderInput("text", "insurance_cover", "Insurance Cover")}
          {renderInput("text", "npi", "Insurance Policy Number")}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
          <div className="mb-6">
            <p className="mb-2 font-medium">Upload License</p>
            <div className="overflow-hidden flex flex-col items-center justify-center p-9 lg:p-24 h-auto lg:h-32 gap-2 border border-blue-300 border-dashed rounded-md cursor-pointer  relative">
              <input
                type="file"
                name="license_file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "license_file")}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />

              {licensePreview ? (
                <img
                  src={licensePreview}
                  alt="License Preview"
                  className="h-20 mb-3 object-contain"
                />
              ) : (
                <>
                  <img
                    className="w-[40px] h-[40px]"
                    src={UploadIcon}
                    alt="Upload"
                  />
                </>
              )}
              <p className="text-sm text-center text-gray-500">
                Drag & Drop or{" "}
                <span className="text-blue-500">Choose File</span> to Upload
              </p>
              <p className="hidden [@media(min-width:1200px)]:block text-xs text-gray-400">
                Supported formats: JPEG, PNG
              </p>
            </div>
            {errors.license_file && (
              <div className="text-red-500 text-sm">{errors.license_file}</div>
            )}
          </div>
          <div className="mb-6">
            <p className="mb-2 font-medium">Upload Insurance Doc</p>
            <div className="overflow-hidden flex flex-col p-9 lg:p-24 h-auto lg:h-32 items-center justify-center gap-2 border border-blue-300 border-dashed rounded-md cursor-pointer relative">
              <input
                type="file"
                name="insurance_file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "insurance_file")}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />

              {insurancePreview ? (
                <img
                  src={insurancePreview}
                  alt="Insurance Document Preview"
                  className="h-20 mb-3 object-contain"
                />
              ) : (
                <>
                  <img
                    className="w-[40px] h-[40px]"
                    src={UploadIcon}
                    alt="Upload"
                  />
                </>
              )}
              <p className="text-sm text-center text-gray-500 ">
                Drag & Drop or{" "}
                <span className="text-blue-500">Choose File</span> to Upload
              </p>
              <p className="hidden [@media(min-width:1200px)]:block text-xs text-gray-400">
                Supported formats: JPEG, PNG
              </p>
            </div>
            {errors.insurance_file && (
              <div className="text-red-500 text-sm">
                {errors.insurance_file}
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-5 mt-10">
          <button
            type="button"
            onClick={() => navigate("/agency/dme-agency")}
            className="px-5 py-3 rounded-md bg-gray-100 border"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-[30px] py-3 rounded-md bg-blue-500 text-white border"
          >
            {isEditMode ? "Update" : "Add New DME Agency"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewDMEUser;
