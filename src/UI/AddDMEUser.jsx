import React, { useState } from "react";
import { GrDocumentUpload } from "react-icons/gr";
import { NavLink, useNavigate } from "react-router-dom";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import useAddDMe from "../Services/useAddDMe";
import useGetAllStatesCities from "../Services/useGetStateCities";

const AddDMEUser = () => {
  const detail = JSON.parse(localStorage.getItem("detail"));

  const [previewLicense, setPreviewLicense] = useState(null);
  const [previewInsurance, setPreviewInsurance] = useState(null);
  const navigate = useNavigate();
  const {
    stateCities,
    error: stateCitiesError,
    loading: loadingStates,
  } = useGetAllStatesCities();
  const [availableCities, setAvailableCities] = useState([]);

  const { mutate: addDMEUser, isError, error, isLoading } = useAddDMe();

  const initialValues = {
    first_name: "",
    email: "",
    mobile_number: "",
    pten_number: "",
    city: "",
    state: "",
    business_insurance_number: "",
    license_number: "",
    insurance_cover: "",
    npi: "",
    license_file: null,
    insurance_file: null,
  };

const validationSchema = Yup.object({
  first_name: Yup.string()
    .test(
      "no-leading-space",
      "Cannot start with a space",
      (value) => !value || value.trimStart() === value
    )
    .required("Company Name is required"),

  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),

  mobile_number: Yup.string()
    .required("Mobile Number is required")
    .test(
      "valid-phone",
      "Invalid phone number",
      (value) => value && value.replace(/\D/g, "").length >= 10
    ),

  pten_number: Yup.string()
    .matches(
      /^[A-Za-z0-9]{4,10}$/,
      "PTEN must be 4-10 alphanumeric characters"
    )
    .required("PTEN Number is required"),

  city: Yup.string()
    .test(
      "no-leading-space",
      "Cannot start with a space",
      (value) => !value || value.trimStart() === value
    )
    .required("City is required"),

  state: Yup.string().required("State is required"),

  business_insurance_number: Yup.string()
    .matches(
      /^[A-Za-z0-9-]{8,15}$/,
      "Insurance Number must be 8-15 characters (letters, numbers, or -)"
    )
    .required("Insurance Number is required"),

  license_number: Yup.string()
    .matches(
      /^[A-Za-z0-9]{6,12}$/,
      "License Number must be 6-12 alphanumeric characters"
    )
    .required("License Number is required"),

  insurance_cover: Yup.string().required("Insurance Cover is required"),

  npi: Yup.string()
    .matches(/^[0-9]{10}$/, "NPI must be exactly 10 digits")
    .required("NPI is required"),

  license_file: Yup.mixed()
    .test(
      "fileSize",
      "File too large (max 2MB)",
      (value) => !value || value.size <= 2000000
    )
    .test(
      "fileType",
      "Unsupported format (JPEG, PNG, PDF)",
      (value) =>
        !value ||
        ["image/jpeg", "image/png", "application/pdf"].includes(value.type)
    )
    .required("License file is required"),

  insurance_file: Yup.mixed()
    .test(
      "fileSize",
      "File too large (max 2MB)",
      (value) => !value || value.size <= 2000000
    )
    .test(
      "fileType",
      "Unsupported format (JPEG, PNG, PDF)",
      (value) =>
        !value ||
        ["image/jpeg", "image/png", "application/pdf"].includes(value.type)
    )
    .required("Insurance document is required"),
});

  const handleFileChange = (e, setFieldValue, fieldName, setPreview) => {
    const file = e.target.files[0];
    if (!file) return;

    setFieldValue(fieldName, file);

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleStateChange = (e, setFieldValue) => {
    const state = e.target.value;
    setFieldValue("state", state);
    setFieldValue("city", "");
    const citiesForState = stateCities?.countries?.USA?.[state] || [];
    setAvailableCities(citiesForState);
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });

      addDMEUser(formData);
      // toast.success("DME User added successfully!");
      resetForm();
      setPreviewLicense(null);
      setPreviewInsurance(null);
      if (detail?.is_admin) {
        navigate("/admin/dme-agency");
      } else {
        navigate("/superadmin/dme-agency");
      }
    } catch (err) {
      toast.error(
        error.response?.data?.email[0] ||
          "Failed to add DME Agency"
      );
    }
  };

  const preventLeadingSpace = (e) => {
    if (e.target.value === "" && e.key === " ") {
      e.preventDefault();
    }
  };


  

  const handleTrim = (e, setFieldValue, fieldName) => {
    setFieldValue(fieldName, e.target.value.trimStart());
  };

  const handlePaste = (e, setFieldValue, fieldName) => {
    const pastedText = e.clipboardData.getData("text");
    if (pastedText.startsWith(" ")) {
      e.preventDefault();
      setFieldValue(fieldName, pastedText.trimStart());
    }
  };

  const renderInputField = ({
    label,
    name,
    type = "text",
    setFieldValue,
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
              onKeyDown={preventLeadingSpace}
              onChange={(e) => {
                field.onChange(e);
                handleTrim(e, setFieldValue, name);
              }}
              onPaste={(e) => handlePaste(e, setFieldValue, name)}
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

  const renderPhoneInput = ({ label, name }) => (
    <div className="mb-4 w-full max-w-2xl">
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <Field name={name}>
        {({ field, form, meta }) => (
          <div>
            <PhoneInput
              country={"us"}
              value={field.value}
              onChange={(phone) => form.setFieldValue(name, phone)}
              inputProps={{
                name: field.name,
                required: true,
              }}
              inputClass={`!w-full !h-12 text-base p-3 border ${
                meta.touched && meta.error
                  ? "border-red-500"
                  : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              containerClass="react-tel-input w-full max-w-2xl"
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
    key,
    ...props
  }) => (
    <div className="mb-4">
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <Field
        key={key}
        as="select"
        name={name}
        className={`w-full p-2.5 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          disabled ? "bg-gray-100" : ""
        }`}
        disabled={disabled}
        {...(onChange ? { onChange } : {})}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Field>
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-500 text-xs mt-1"
      />
    </div>
  );

  const renderFileUpload = ({
    label,
    name,
    preview,
    setPreview,
    setFieldValue,
    value,
  }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        type="file"
        id={name}
        name={name}
        onChange={(e) => handleFileChange(e, setFieldValue, name, setPreview)}
        className="hidden"
        accept="image/jpeg,image/png"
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
        ) : (
          <div className="bg-blue-600 rounded-full p-2 mb-3">
            <GrDocumentUpload className="w-5 h-5 text-white" />
          </div>
        )}
        <p className="text-sm text-center mb-1">
          Drag & Drop or <span className="text-blue-600">choose file</span> to
          upload
        </p>
        <p className="text-xs text-gray-500">
          Supported formats: Jpeg, png (max 2MB)
        </p>
        {value && <p className="text-xs mt-2 text-gray-600">{value.name}</p>}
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
  const insuranceOptions = [
    "Professional Liability",
    "General Liability",
    "Both",
  ];

  return (
    <div className="w-[95%] mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Add New DME Agency</h1>
      <div className="flex items-center text-sm text-gray-600 mb-6">
        <span>DME Agency</span>
        <span className="mx-2">{">"}</span>
        <span>Add New DME Agency</span>
      </div>

      {isError && (
        <div className="text-red-500 mb-4">
          {error?.response?.data?.message || "An error occurred"}
        </div>
      )}

      {stateCitiesError && (
        <div className="text-red-500 mb-4">
          Failed to load states and cities data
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
                name: "first_name",
                setFieldValue,
              })}

              {/* {renderInputField({
                label: "Last Name",
                name: "last_name",
                setFieldValue,
              })} */}

              {renderInputField({
                label: "Email Address",
                name: "email",
                type: "email",
                setFieldValue,
              })}

              {renderPhoneInput({
                label: "Mobile Number",
                name: "mobile_number",
              })}

              {renderInputField({
                label: "PTEN Number",
                name: "pten_number",
                setFieldValue,
                maxLength: 10,
              })}

{renderInputField({
  label: "NPI Number",
  name: "npi",
  setFieldValue,
  maxLength: 10,   // ✅ Correct syntax
})}

              {!loadingStates &&
                renderSelectField({
                  label: "State",
                  name: "state",
                  options: states,
                  placeholder: "Select State",
                  setFieldValue,
                  onChange: (e) => handleStateChange(e, setFieldValue),
                })}

              {renderSelectField({
                label: "City",
                name: "city",
                options: availableCities,
                placeholder: values.state
                  ? "Select City"
                  : "Select State first",
                disabled: !values.state,
                key: `city-select-${values.state}`,
                setFieldValue,
              })}

              {renderInputField({
                label: "Business Insurance Number",
                name: "business_insurance_number",
                setFieldValue,
                maxLength: 15,
              })}

              {renderInputField({
                label: "License Number",
                name: "license_number",
                setFieldValue,
                maxLength: 12,
              })}

              {renderSelectField({
                label: "Insurance Cover",
                name: "insurance_cover",
                options: insuranceOptions,
                placeholder: "Select Insurance Type",
                setFieldValue,
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {renderFileUpload({
                label: "Upload License",
                name: "license_file",
                preview: previewLicense,
                setPreview: setPreviewLicense,
                setFieldValue,
                value: values.license_file,
              })}

              {renderFileUpload({
                label: "Upload Insurance Doc",
                name: "insurance_file",
                preview: previewInsurance,
                setPreview: setPreviewInsurance,
                setFieldValue,
                value: values.insurance_file,
              })}
            </div>

            <div className="flex justify-end mt-8 space-x-4">
              <NavLink
                to={
                  detail?.is_admin
                    ? "/admin/dme-agency"
                    : "/superadmin/dme-agency"
                }
                className="w-full md:w-auto"
              >
                <button className="font-medium bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm px-6 py-2 rounded-md flex items-center gap-2 transition-colors">
                  Cancel
                </button>
              </NavLink>

              <button
                type="submit"
                disabled={isLoading || loadingStates}
                className={`px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
                  isLoading || loadingStates
                    ? "opacity-70 cursor-not-allowed"
                    : ""
                }`}
              >
                {isLoading ? "Adding..." : "Add DME Agency"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default AddDMEUser;
