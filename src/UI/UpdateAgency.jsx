import { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import useUpdateAgency from "../Services/AgencyMarketer/useUpdateAgency";
import useGetSingleAgency from "../Services/AgencyMarketer/useGetSingleAgency";
import useGetAllStatesCities from "../Services/useGetStateCities";
import { GrDocumentUpload } from "react-icons/gr";
import Loader from "../Components/Loader";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import toast from "react-hot-toast";

const UpdateAgency = () => {
  const detail = JSON.parse(localStorage.getItem("detail"));

  const { id } = useParams();
  const {
    agency,
    isLoading: isFetching,
    isError,
    error: fetchError,
  } = useGetSingleAgency(id);

  const { updateMutate, isLoading, error } = useUpdateAgency();
  const [previewLicense, setPreviewLicense] = useState(null);
  const [previewInsurance, setPreviewInsurance] = useState(null);
  const [availableCities, setAvailableCities] = useState([]);
  const { stateCities } = useGetAllStatesCities();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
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
  });

  const [errors, setErrors] = useState({});
  const [originalData, setOriginalData] = useState(null);

  useEffect(() => {
    if (agency && stateCities) {
      const initialData = {
        name: agency?.name || "",
        contact_name: agency?.contact_name || "",
        conatct_mobile_number: agency?.conatct_mobile_number || "",
        mobile_number: agency?.mobile_number || "",
        email: agency?.email || "",
        address: agency?.address || "",
        city: agency?.city || "",
        state: agency?.state || "",
        business_insurance_number: agency?.business_insurance_number || "",
        dme_license_number: agency?.dme_license_number || "",
        insurrence_cover: agency?.insurrence_cover || "",
        insurrence_policy_number: agency?.insurrence_policy_number || "",
      };
      
      setFormData({
        ...initialData,
        license_file: null,
        insurance_file: null,
      });
      
      setPreviewLicense(agency?.license_file || null);
      setPreviewInsurance(agency?.insurance_file || null);
      setOriginalData(initialData);
      
      // Set initial cities based on agency's state
      if (agency?.state) {
        const citiesForState = stateCities?.countries?.USA?.[agency.state] || [];
        setAvailableCities(citiesForState);
      }
    }
  }, [agency, stateCities]);

  const handleStateChange = (state) => {
    setFormData((prev) => ({ ...prev, state, city: "" }));
    const citiesForState = stateCities?.countries?.USA?.[state] || [];
    setAvailableCities(citiesForState);
  };

  // Format business insurance number as XX-XXXXXXX
  const formatBusinessInsurance = (value) => {
    if (!value) return value;
    
    // Remove all non-digit characters
    const numbers = value.replace(/\D/g, '');
    
    // Apply format XX-XXXXXXX
    if (numbers.length <= 2) {
      return numbers;
    }
    return `${numbers.slice(0, 2)}-${numbers.slice(2, 9)}`;
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Company Name is required";
    } else if (formData.name.startsWith(" ")) {
      newErrors.name = "Cannot start with a space";
    }

    if (!formData.contact_name.trim()) {
      newErrors.contact_name = "Contact Name is required";
    } else if (formData.contact_name.startsWith(" ")) {
      newErrors.contact_name = "Cannot start with a space";
    }

    if (
      !formData.mobile_number ||
      formData.mobile_number.replace(/\D/g, "").length < 10
    ) {
      newErrors.mobile_number = "Valid phone number is required";
    }

    if (
      formData.conatct_mobile_number &&
      formData.conatct_mobile_number.replace(/\D/g, "").length < 10
    ) {
      newErrors.conatct_mobile_number = "Valid phone number is required";
    }

    if (
      !formData.email ||
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)
    ) {
      newErrors.email = "Valid email is required";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    } else if (formData.address.startsWith(" ")) {
      newErrors.address = "Cannot start with a space";
    }

    if (!formData.state) {
      newErrors.state = "State is required";
    }

    if (!formData.city) {
      newErrors.city = "City is required";
    }

    if (
      !formData.business_insurance_number ||
      !/^\d{2}-\d{7}$/.test(formData.business_insurance_number)
    ) {
      newErrors.business_insurance_number = "EIN must be in format XX-XXXXXXX";
    }

    if (
      !formData.dme_license_number ||
      !/^[A-Za-z0-9]{10}$/.test(formData.dme_license_number)
    ) {
      newErrors.dme_license_number =
        "DME License Number must be alphanumeric and exactly 10 characters";
    }

    if (!formData.insurrence_cover.trim()) {
      newErrors.insurrence_cover = "Insurance cover is required";
    } else if (!/^[a-zA-Z0-9]+$/.test(formData.insurrence_cover)) {
      newErrors.insurrence_cover = "Must be alphanumeric";
    } else if (formData.insurrence_cover.startsWith(" ")) {
      newErrors.insurrence_cover = "Cannot start with a space";
    }

    if (!formData.insurrence_policy_number.trim()) {
      newErrors.insurrence_policy_number = "Insurance Policy Number is required";
    } else if (!/^[a-zA-Z0-9]{11}$/.test(formData.insurrence_policy_number)) {
      newErrors.insurrence_policy_number = "Must be exactly 11 alphanumeric characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Prevent leading spaces for relevant fields
    const processedValue = [
      "name",
      "contact_name",
      "address",
      "city",
      "state",
      "insurrence_cover",
    ].includes(name)
      ? value.replace(/^\s+/g, "")
      : value;

    if (name === "state") {
      handleStateChange(value);
    } else if (name === "business_insurance_number") {
      // Format EIN number as XX-XXXXXXX
      const formatted = formatBusinessInsurance(value);
      setFormData((prev) => ({ ...prev, [name]: formatted }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: processedValue }));
    }
  };

  const handlePhoneChange = (value, name) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (file.size > 2000000) {
      setErrors((prev) => ({ ...prev, [field]: "File too large (max 2MB)" }));
      return;
    }

    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Unsupported format (JPEG, PNG, PDF)",
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: file }));
    setErrors((prev) => ({ ...prev, [field]: null }));

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      field === "license_file"
        ? setPreviewLicense(reader.result)
        : setPreviewInsurance(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    // ✅ check if user made changes
    const hasChanges =
      Object.keys(originalData || {}).some(
        (key) => formData[key] !== originalData[key]
      ) ||
      formData.license_file instanceof File ||
      formData.insurance_file instanceof File;

    if (!hasChanges) {
      toast.error("No changes detected to update");
      return;
    }

    const formDataToSend = new FormData();
    // Append all fields
    Object.keys(formData).forEach((key) => {
      if (key === "license_file" || key === "insurance_file") {
        if (formData[key] instanceof File) {
          formDataToSend.append(key, formData[key]);
        }
      } else {
        formDataToSend.append(key, formData[key] || "");
      }
    });

    updateMutate(
      { id, data: formDataToSend },
      {
        onSuccess: () => {
          toast.success("Agency updated successfully!");
          if (detail?.is_admin) {
            navigate("/admin/agency-marketer");
          } else if (detail?.is_superadmin) {
            navigate("/superadmin/agency-marketer");
          }
        },
        onError: (error) => {
          toast.error(
            error?.response?.data?.message || "Failed to update agency"
          );
        },
      }
    );
  };

  const preventLeadingSpace = (e) => {
    if (e.target.value === "" && e.key === " ") {
      e.preventDefault();
    }
  };

  if (isFetching) {
    return <Loader style="h-full" />;
  }

  return (
    <div className="w-[95%] mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Update Agency Marketer</h1>
      <div className="flex items-center text-sm text-gray-600 mb-6">
        <span>Agency Marketer</span>
        <span className="mx-2">{">"}</span>
        <span>Update Agency Marketer</span>
      </div>

      {error && (
        <div className="text-red-500 mb-4">
          {error?.response?.data?.message || "An error occurred"}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-sm border border-gray-100"
        encType="multipart/form-data"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Company Name */}
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm text-gray-600 mb-1">
              Company Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              maxLength={25}
              value={formData.name}
              onChange={handleChange}
              onKeyDown={preventLeadingSpace}
              className={`w-full p-2.5 border ${
                errors.name ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          {/* Phone Number */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Phone Number
            </label>
            <PhoneInput
              country="us"
              value={formData.mobile_number}
              onChange={(value) => handlePhoneChange(value, "mobile_number")}
              inputProps={{
                name: "mobile_number",
                id: "mobile_number",
                required: true,
              }}
              inputClass={`!w-full !h-12 text-base p-3 border ${
                errors.mobile_number ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              containerClass="react-tel-input w-full"
            />
            {errors.mobile_number && (
              <p className="text-red-500 text-xs mt-1">
                {errors.mobile_number}
              </p>
            )}
          </div>

          {/* Contact Name */}
          <div className="mb-4">
            <label
              htmlFor="contact_name"
              className="block text-sm text-gray-600 mb-1"
            >
              Contact Person Name
            </label>
            <input
              type="text"
              name="contact_name"
              id="contact_name"
              maxLength={15}
              value={formData.contact_name}
              onChange={handleChange}
              onKeyDown={preventLeadingSpace}
              className={`w-full p-2.5 border ${
                errors.contact_name ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            {errors.contact_name && (
              <p className="text-red-500 text-xs mt-1">{errors.contact_name}</p>
            )}
          </div>

          {/* Contact Phone Number */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Contact Phone Number
            </label>
            <PhoneInput
              country="us"
              value={formData.conatct_mobile_number}
              onChange={(value) =>
                handlePhoneChange(value, "conatct_mobile_number")
              }
              inputProps={{
                name: "conatct_mobile_number",
                id: "conatct_mobile_number",
              }}
              inputClass={`!w-full !h-12 text-base p-3 border ${
                errors.conatct_mobile_number
                  ? "border-red-500"
                  : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              containerClass="react-tel-input w-full"
            />
            {errors.conatct_mobile_number && (
              <p className="text-red-500 text-xs mt-1">
                {errors.conatct_mobile_number}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm text-gray-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full p-2.5 border ${
                errors.email ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Address */}
          <div className="mb-4">
            <label
              htmlFor="address"
              className="block text-sm text-gray-600 mb-1"
            >
              Address
            </label>
            <input
              type="text"
              name="address"
              id="address"
              value={formData.address}
              onChange={handleChange}
              onKeyDown={preventLeadingSpace}
              className={`w-full p-2.5 border ${
                errors.address ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address}</p>
            )}
          </div>

          {/* State */}
          <div className="mb-4">
            <label htmlFor="state" className="block text-sm text-gray-600 mb-1">
              State
            </label>
            <select
              name="state"
              id="state"
              value={formData.state}
              onChange={handleChange}
              className={`w-full p-2.5 border ${
                errors.state ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            >
              <option value="">Select State</option>
              {Object.keys(stateCities?.countries?.USA || {}).map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            {errors.state && (
              <p className="text-red-500 text-xs mt-1">{errors.state}</p>
            )}
          </div>

          {/* City */}
          <div className="mb-4">
            <label htmlFor="city" className="block text-sm text-gray-600 mb-1">
              City
            </label>
            <select
              name="city"
              id="city"
              value={formData.city}
              onChange={handleChange}
              className={`w-full p-2.5 border ${
                errors.city ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
              disabled={!formData.state}
            >
              <option value="">Select City</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {errors.city && (
              <p className="text-red-500 text-xs mt-1">{errors.city}</p>
            )}
          </div>

          {/* Business EIN Number */}
          <div className="mb-4">
            <label
              htmlFor="business_insurance_number"
              className="block text-sm text-gray-600 mb-1"
            >
              Business EIN Number
            </label>
            <input
              type="text"
              name="business_insurance_number"
              id="business_insurance_number"
              value={formData.business_insurance_number}
              onChange={handleChange}
              className={`w-full p-2.5 border ${
                errors.business_insurance_number
                  ? "border-red-500"
                  : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="XX-XXXXXXX"
              maxLength={10}
              required
            />
            {errors.business_insurance_number && (
              <p className="text-red-500 text-xs mt-1">
                {errors.business_insurance_number}
              </p>
            )}
          </div>

          {/* DME License Number */}
          <div className="mb-4">
            <label
              htmlFor="dme_license_number"
              className="block text-sm text-gray-600 mb-1"
            >
              DME License Number
            </label>
            <input
              type="text"
              name="dme_license_number"
              id="dme_license_number"
              value={formData.dme_license_number}
              onChange={handleChange}
              className={`w-full p-2.5 border ${
                errors.dme_license_number ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Alphanumeric (10 chars)"
              maxLength={10}
              required
            />
            {errors.dme_license_number && (
              <p className="text-red-500 text-xs mt-1">
                {errors.dme_license_number}
              </p>
            )}
          </div>

          {/* Insurance Cover */}
          <div className="mb-4">
            <label
              htmlFor="insurrence_cover"
              className="block text-sm text-gray-600 mb-1"
            >
              Insurance Cover
            </label>
            <input
              type="text"
              name="insurrence_cover"
              id="insurrence_cover"
              maxLength={64}
              value={formData.insurrence_cover}
              onChange={handleChange}
              onKeyDown={preventLeadingSpace}
              className={`w-full p-2.5 border ${
                errors.insurrence_cover ? "border-red-500" : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            {errors.insurrence_cover && (
              <p className="text-red-500 text-xs mt-1">
                {errors.insurrence_cover}
              </p>
            )}
          </div>

          {/* Insurance Policy Number */}
          <div className="mb-4">
            <label
              htmlFor="insurrence_policy_number"
              className="block text-sm text-gray-600 mb-1"
            >
              Insurance Policy Number
            </label>
            <input
              type="text"
              name="insurrence_policy_number"
              id="insurrence_policy_number"
              value={formData.insurrence_policy_number}
              onChange={handleChange}
              className={`w-full p-2.5 border ${
                errors.insurrence_policy_number
                  ? "border-red-500"
                  : "border-gray-200"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              maxLength={11}
              required
            />
            {errors.insurrence_policy_number && (
              <p className="text-red-500 text-xs mt-1">
                {errors.insurrence_policy_number}
              </p>
            )}
          </div>

          {/* License File Upload */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Upload License
            </label>
            <input
              type="file"
              id="licenseFile"
              name="license_file"
              className="hidden"
              accept="image/jpeg,image/png,application/pdf"
              onChange={(e) => handleFileChange(e, "license_file")}
            />
            <label
              htmlFor="licenseFile"
              className="border border-dashed border-blue-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
            >
              {previewLicense ? (
                <img
                  src={previewLicense}
                  alt="License preview"
                  className="h-20 mb-3 object-contain"
                />
              ) : (
                <div className="bg-blue-600 rounded-full p-2 mb-3">
                  <GrDocumentUpload className="w-5 h-5 text-white" />
                </div>
              )}
              <p className="text-sm text-center mb-1">
                Drag & Drop or{" "}
                <span className="text-blue-600">choose file</span> to upload
              </p>
              <p className="text-xs text-gray-500">
                Supported formats: JPEG, PNG, PDF (max 2MB)
              </p>
              {formData.license_file && (
                <p className="text-xs mt-2 text-gray-600">
                  {formData.license_file.name}
                </p>
              )}
            </label>
            {errors.license_file && (
              <p className="text-red-500 text-xs mt-1">{errors.license_file}</p>
            )}
          </div>

          {/* Insurance File Upload */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Upload Insurance Doc
            </label>
            <input
              type="file"
              id="insuranceFile"
              name="insurance_file"
              className="hidden"
              accept="image/jpeg,image/png,application/pdf"
              onChange={(e) => handleFileChange(e, "insurance_file")}
            />
            <label
              htmlFor="insuranceFile"
              className="border border-dashed border-blue-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
            >
              {previewInsurance ? (
                <img
                  src={previewInsurance}
                  alt="Insurance preview"
                  className="h-20 mb-3 object-contain"
                />
              ) : (
                <div className="bg-blue-600 rounded-full p-2 mb-3">
                  <GrDocumentUpload className="w-5 h-5 text-white" />
                </div>
              )}
              <p className="text-sm text-center mb-1">
                Drag & Drop or{" "}
                <span className="text-blue-600">choose file</span> to upload
              </p>
              <p className="text-xs text-gray-500">
                Supported formats: JPEG, PNG, PDF (max 2MB)
              </p>
              {formData.insurance_file && (
                <p className="text-xs mt-2 text-gray-600">
                  {formData.insurance_file.name}
                </p>
              )}
            </label>
            {errors.insurance_file && (
              <p className="text-red-500 text-xs mt-1">
                {errors.insurance_file}
              </p>
            )}
          </div>
        </div>

        {/* Buttons */}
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
            {isLoading ? "Updating..." : "Update Agency"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateAgency;