import React, { useState } from "react";
import { GrDocumentUpload } from "react-icons/gr";
import { NavLink, useNavigate } from "react-router-dom";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import useAddNewAgency from "../Services/useAddNewAgency";
import useGetAllStatesCities from "../Services/useGetStateCities";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const AddNewAgency = () => {
  const [previewLicense, setPreviewLicense] = useState(null);
  const [previewInsurance, setPreviewInsurance] = useState(null);
  const navigate = useNavigate();
  
  const {
    stateCities,
    error: stateCitiesError,
    loading: loadingStates,
  } = useGetAllStatesCities();
  
  const [availableCities, setAvailableCities] = useState([]);
  const {
    mutate: addAgencyUser,
    isError,
    error,
    isLoading,
  } = useAddNewAgency();
  
  const detail = JSON.parse(localStorage.getItem("detail"));

  const initialValues = {
    name: "",
    contact_name: "",
    conatct_mobile_number: "",
    mobile_number: "",
    email: "",
    address: "",
    city: "",
    state: "",
    business_insurance_number: "",
    dme_license_number: "",
    insurrence_cover: "",
    insurrence_policy_number: "",
    license_file: null,
    insurance_file: null,
  };

  // Helper functions for input handling
  const formatBusinessInsurance = (value) => {
    if (!value) return value;
    
    const numbers = value.replace(/\D/g, '');
    
    if (numbers.length <= 2) {
      return numbers;
    }
    return `${numbers.slice(0, 2)}-${numbers.slice(2, 9)}`;
  };

  const handleNameChange = (e, setFieldValue, fieldName) => {
    const { value } = e.target;
    
    // Remove spaces at the beginning
    const noStartingSpace = value.replace(/^\s+/g, '');
    
    // Update the formik value
    setFieldValue(fieldName, noStartingSpace);
  };

  const handleAlphanumericInput = (e, setFieldValue, fieldName, maxLength = null) => {
    const { value } = e.target;
    
    // Remove any non-alphanumeric characters
    const alphanumericOnly = value.replace(/[^a-zA-Z0-9]/g, '');
    
    // Apply max length if specified
    const formattedValue = maxLength ? alphanumericOnly.slice(0, maxLength) : alphanumericOnly;
    
    setFieldValue(fieldName, formattedValue);
  };

  const handleTextInput = (e, setFieldValue, fieldName, regex = /[A-Za-z0-9\s.,#'-]/) => {
    const { value } = e.target;
    
    // Remove spaces at the beginning
    const noStartingSpace = value.replace(/^\s+/g, '');
    
    // Remove any characters that don't match the regex pattern
    const filteredValue = noStartingSpace.split('').filter(char => 
      regex.test(char)
    ).join('');
    
    setFieldValue(fieldName, filteredValue);
  };

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string()
      .trim()
      .min(1, "Company Name is required")
      .matches(/^[^\s]/, "Company Name cannot start with a space")
      .matches(/^[A-Za-z0-9\s&.,'-]+$/, "Company Name contains invalid characters")
      .required("Company Name is required"),
    contact_name: Yup.string()
      .trim()
      .matches(/^[A-Za-z\s.'-]+$/, "Contact Name must contain only letters, spaces, and allowed characters (., '-)")
      .matches(/^[^\s]/, "Contact Name cannot start with a space")
      .nullable(),
    mobile_number: Yup.string()
      .required("Mobile Number is required")
      .test('is-valid-phone', 'Invalid phone number (minimum 10 digits)', (value) => {
        return value && value.replace(/\D/g, '').length >= 10;
      }),
    conatct_mobile_number: Yup.string()
      .test('is-valid-phone', 'Invalid phone number', (value) => {
        if (!value) return true; // Optional field
        return value.replace(/\D/g, '').length >= 10;
      })
      .nullable(),
    email: Yup.string()
      .email("Invalid email format")
      .required("Email is required")
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email cannot contain spaces"),
    address: Yup.string()
      .trim()
      .matches(/^[A-Za-z0-9\s.,#'-]+$/, "Address contains invalid characters")
      .nullable(),
    city: Yup.string()
      .required("City is required")
      .matches(/^[A-Za-z\s.'-]+$/, "City must contain only letters and allowed characters"),
    state: Yup.string()
      .required("State is required"),
    business_insurance_number: Yup.string()
      .matches(
        /^\d{2}-\d{7}$/,
        "Business Insurance Number must be in format XX-XXXXXXX"
      )
      .required("Business Insurance Number is required"),
    dme_license_number: Yup.string()
      .matches(
        /^[A-Za-z0-9]{10}$/,
        "DME License Number must be exactly 10 alphanumeric characters"
      )
      .required("DME License Number is required"),
    insurrence_cover: Yup.string()
      .matches(
        /^[A-Za-z0-9\s]+$/,
        "Insurance Cover must be alphanumeric"
      )
      .required("Insurance Cover is required"),
    insurrence_policy_number: Yup.string()
      .matches(
        /^[A-Za-z0-9]{11}$/,
        "Insurance Policy Number must be exactly 11 alphanumeric characters"
      )
      .required("Insurance Policy Number is required"),
    license_file: Yup.mixed()
      .required("License file is required")
      .test("fileSize", "File too large (max 2MB)", (value) => {
        return value && value.size <= 2000000;
      })
      .test("fileType", "Unsupported format (JPEG, PNG, PDF)", (value) => {
        return value && ["image/jpeg", "image/png", "application/pdf"].includes(value.type);
      }),
    insurance_file: Yup.mixed()
      .required("Insurance document is required")
      .test("fileSize", "File too large (max 2MB)", (value) => {
        return value && value.size <= 2000000;
      })
      .test("fileType", "Unsupported format (JPEG, PNG, PDF)", (value) => {
        return value && ["image/jpeg", "image/png", "application/pdf"].includes(value.type);
      }),
  });

  const handleStateChange = (e, setFieldValue) => {
    const state = e.target.value;
    setFieldValue("state", state);
    setFieldValue("city", "");

    const citiesForState = stateCities?.countries?.USA?.[state] || [];
    setAvailableCities(citiesForState);
  };

  const handleSubmit = (values, { resetForm }) => {
    const formData = new FormData();
    
    Object.keys(values).forEach(key => {
      if (key === 'license_file' || key === 'insurance_file') {
        if (values[key]) {
          formData.append(key, values[key]);
        }
      } else {
        formData.append(key, values[key]);
      }
    });

    formData.append("user", detail.id);

    addAgencyUser(formData, {
      onSuccess: () => {
        toast.success("Agency added successfully!");
        resetForm();
        setPreviewLicense(null);
        setPreviewInsurance(null);
        
        if (detail?.is_admin) {
          navigate("/admin/agency-marketer");
        } else if (detail?.is_superadmin) {
          navigate("/superadmin/agency-marketer");
        }
      },
      onError: (err) => {
        toast.error(
          err?.response?.data?.message ||
            "Failed to add agency. Please try again."
        );
      }
    });
  };

  const renderInputField = ({
    label,
    name,
    type = "text",
    setFieldValue,
    formatFunction,
    maxLength,
    inputHandler,
    regex,
    ...props
  }) => (
    <div className="mb-4">
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <Field name={name}>
        {({ field, meta }) => (
          <div>
            <input
              {...field}
              type={type}
              value={field.value || ''}
              onChange={(e) => {
                let value = e.target.value;
                
                if (inputHandler) {
                  inputHandler(e, setFieldValue, name, regex);
                } else if (formatFunction) {
                  value = formatFunction(value);
                  setFieldValue(name, value);
                } else {
                  setFieldValue(name, value);
                }
              }}
              maxLength={maxLength}
              className={`w-full p-2.5 border ${
                meta.touched && meta.error
                  ? "border-red-500"
                  : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              {...props}
            />
            <ErrorMessage
              name={name}
              component="div"
              className="text-red-500 text-xs mt-1"
            />
          </div>
        )}
      </Field>
    </div>
  );

  const renderPhoneInput = ({ label, name, setFieldValue }) => (
    <div className="mb-4">
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <Field name={name}>
        {({ field, meta }) => (
          <div>
            <PhoneInput
              country={"us"}
              value={field.value}
              onChange={(phone) => setFieldValue(name, phone)}
              containerClass="w-full"
              inputClass={`!w-full  !pr-10 border ${
                meta.touched && meta.error
                  ? "!border-red-500"
                  : "!border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              inputProps={{
                required: true,
              }}
            />
            <ErrorMessage
              name={name}
              component="div"
              className="text-red-500 text-xs mt-1"
            />
          </div>
        )}
      </Field>
    </div>
  );

  const renderSelectField = ({
    label,
    name,
    options,
    placeholder = "Select an option",
    setFieldValue,
    onChange,
    disabled = false,
    ...props
  }) => (
    <div className="mb-4">
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <Field name={name}>
        {({ field, meta }) => (
          <div>
            <select
              {...field}
              className={`w-full p-2.5 border ${
                meta.touched && meta.error
                  ? "border-red-500"
                  : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                disabled ? "bg-gray-100" : ""
              }`}
              disabled={disabled}
              onChange={onChange || field.onChange}
              {...props}
            >
              <option value="">{placeholder}</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ErrorMessage
              name={name}
              component="div"
              className="text-red-500 text-xs mt-1"
            />
          </div>
        )}
      </Field>
    </div>
  );

  const renderFileUpload = ({
    label,
    name,
    preview,
    setPreview,
    setFieldValue,
    values
  }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        type="file"
        id={name}
        name={name}
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) {
            setFieldValue(name, file);
            if (file.type.includes('image')) {
              const reader = new FileReader();
              reader.onloadend = () => setPreview(reader.result);
              reader.readAsDataURL(file);
            } else {
              // For PDF files, show a document icon instead
              setPreview(null);
            }
          }
        }}
        className="hidden"
        accept="image/jpeg,image/png,application/pdf"
      />
      <label
        htmlFor={name}
        className="border border-dashed border-blue-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
      >
        {preview ? (
          <img
            src={preview}
            alt={`${name} preview`}
            className="h-20 mb-3 object-contain"
          />
        ) : values[name] && values[name].type === 'application/pdf' ? (
          <div className="bg-blue-600 rounded-full p-2 mb-3">
            <GrDocumentUpload className="w-5 h-5 text-white" />
          </div>
        ) : (
          <div className="bg-blue-600 rounded-full p-2 mb-3">
            <GrDocumentUpload className="w-5 h-5 text-white" />
          </div>
        )}
        <p className="text-sm text-center mb-1">
          Drag & Drop or <span className="text-blue-600">choose file</span> to upload
        </p>
        <p className="text-xs text-gray-500">
          Supported formats: JPEG, PNG, PDF (max 2MB)
        </p>
      </label>
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-500 text-xs mt-1"
      />
    </div>
  );

  const states = stateCities?.countries?.USA
    ? Object.keys(stateCities.countries.USA)
    : [];

  return (
    <div className="w-[95%] mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Add New Agency Marketer</h1>
      <div className="flex items-center text-sm text-gray-600 mb-6">
        <span>Agency Marketer</span>
        <span className="mx-2">{">"}</span>
        <span>Add New Agency Marketer</span>
      </div>

      {isError && (
        <div className="text-red-500 mb-4">
          {error?.response?.data?.message || "An error occurred"}
        </div>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, values }) => (
          <Form className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInputField({
                label: "Company Name",
                name: "name",
                setFieldValue,
                inputHandler: handleTextInput,
                regex: /[A-Za-z0-9\s&.,'-]/,
              })}

              {renderPhoneInput({
                label: "Phone Number",
                name: "mobile_number",
                setFieldValue,
              })}

              {renderInputField({
                label: "Contact Person Name",
                name: "contact_name",
                setFieldValue,
                inputHandler: handleTextInput,
                regex: /[A-Za-z\s.'-]/,
              })}

              {renderPhoneInput({
                label: "Contact Person Phone Number",
                name: "conatct_mobile_number",
                setFieldValue,
              })}

              {renderInputField({
                label: "Email Address",
                name: "email",
                type: "email",
                setFieldValue,
              })}

              {/* {renderInputField({
                label: "Address",
                name: "address",
                setFieldValue,
                inputHandler: handleTextInput,
                regex: /[A-Za-z0-9\s.,#'-]/,
              })} */}

              {renderSelectField({
                label: "State",
                name: "state",
                options: states,
                placeholder: "Select State",
                setFieldValue,
                onChange: (e) => handleStateChange(e, setFieldValue),
                disabled: loadingStates,
              })}

              {renderSelectField({
                label: "City",
                name: "city",
                options: availableCities,
                placeholder: values.state ? "Select City" : "Select State first",
                setFieldValue,
                disabled: !values.state || loadingStates,
              })}

              {renderInputField({
                label: "Business EIN Number",
                name: "business_insurance_number",
                setFieldValue,
                formatFunction: formatBusinessInsurance,
                maxLength: 10,
                // placeholder: "XX-XXXXXXX"
              })}

              {renderInputField({
                label: "DME License Number",
                name: "dme_license_number",
                setFieldValue,
                inputHandler: handleAlphanumericInput,
                maxLength: 10,
                // placeholder: "10 alphanumeric characters"
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
              {renderInputField({
                label: "Insurance Cover",
                name: "insurrence_cover",
                setFieldValue,
                inputHandler: handleTextInput,
                regex: /[A-Za-z0-9\s]/,
              })}

              {renderInputField({
                label: "Insurance Policy Number",
                name: "insurrence_policy_number",
                setFieldValue,
                inputHandler: handleAlphanumericInput,
                maxLength: 11,
                // placeholder: ""
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {renderFileUpload({
                label: "Upload License",
                name: "license_file",
                preview: previewLicense,
                setPreview: setPreviewLicense,
                setFieldValue,
                values
              })}

              {renderFileUpload({
                label: "Upload Insurance Doc",
                name: "insurance_file",
                preview: previewInsurance,
                setPreview: setPreviewInsurance,
                setFieldValue,
                values
              })}
            </div>

            <div className="flex justify-end mt-8 space-x-4">
              <NavLink
                to={
                  detail?.is_admin
                    ? "/admin/agency-marketer"
                    : "/superadmin/agency-marketer"
                }
                className="w-full md:w-auto"
              >
                <button
                  type="button"
                  className="font-medium bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm px-6 py-2 rounded-md flex items-center gap-2 transition-colors"
                >
                  Cancel
                </button>
              </NavLink>

              <button
                type="submit"
                disabled={isLoading}
                className={`px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
                  isLoading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? "Adding..." : "Add Agency"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default AddNewAgency;