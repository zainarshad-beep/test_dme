import React, { useEffect, useState } from "react";
import { GrDocumentUpload } from "react-icons/gr";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import useUpdateDME from "../Services/DMEAdmin/useUpdateDME";
import useGetSingleDme from "../Services/DMEAdmin/useGetSingleDme";
import useGetAllStatesCities from "../Services/useGetStateCities";
import Loader from "../Components/Loader";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import toast from "react-hot-toast";
import * as Yup from "yup";

const UpdateDMEUser = () => {
  const { id } = useParams();
  const [initialData, setInitialData] = useState(null);

  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const navigate = useNavigate();

  const { dmeUser, error: fetchError, loading: isFetching } = useGetSingleDme(id);
  const { updateMutate, isLoading, error } = useUpdateDME();
  const { stateCities } = useGetAllStatesCities();

  const [previewLicense, setPreviewLicense] = useState(null);
  const [previewInsurance, setPreviewInsurance] = useState(null);
  const [availableCities, setAvailableCities] = useState([]);
  const [errors, setErrors] = useState({}); // field-level errors

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: "",
    pten_number: "",
    city: "",
    state: "",
    insurance_number: "",
    license_number: "",
    insurance_cover: "",
    npi: "",
    license_file: null,
    insurance_file: null,
  });

  const insuranceOptions = ["Professional Liability", "General Liability", "Both"];

  // ---------- Yup validation schema ----------
  const validationSchema = Yup.object({
    first_name: Yup.string()
      .test("no-leading-space", "Cannot start with a space", (v) => !v || v.trimStart() === v)
      .required("Company Name is required"),
    email: Yup.string().email("Invalid email format").required("Email is required"),
    mobile_number: Yup.string()
      .required("Mobile Number is required")
      .test(
        "valid-phone",
        "Invalid phone number",
        (v) => v && v.replace(/\D/g, "").length >= 10
      ),
    pten_number: Yup.string()
      .matches(/^[A-Za-z0-9]{4,10}$/, "PTEN must be 4–10 alphanumeric characters")
      .required("PTEN Number is required"),
    state: Yup.string().required("State is required"),
    city: Yup.string().required("City is required"),
    insurance_number: Yup.string()
      .matches(/^[A-Za-z0-9-]{8,15}$/, "Insurance Number must be 8–15 characters (letters, numbers, or -)")
      .required("Insurance Number is required"),
    license_number: Yup.string()
      .matches(/^[A-Za-z0-9]{6,12}$/, "License Number must be 6–12 alphanumeric")
      .required("License Number is required"),
    insurance_cover: Yup.string().required("Insurance Cover is required"),
    npi: Yup.string()
      .matches(/^[0-9]{10}$/, "NPI must be exactly 10 digits")
      .required("NPI is required"),
    license_file: Yup.mixed()
      .nullable()
      .test("fileSize", "File too large (max 2MB)", (v) => !v || v.size <= 2000000)
      .test(
        "fileType",
        "Unsupported format (JPEG, PNG, PDF)",
        (v) => !v || ["image/jpeg", "image/png", "application/pdf"].includes(v.type)
      ),
    insurance_file: Yup.mixed()
      .nullable()
      .test("fileSize", "File too large (max 2MB)", (v) => !v || v.size <= 2000000)
      .test(
        "fileType",
        "Unsupported format (JPEG, PNG, PDF)",
        (v) => !v || ["image/jpeg", "image/png", "application/pdf"].includes(v.type)
      ),
  });

  // ---------- Populate form from API ----------
  useEffect(() => {
    if (dmeUser) {
      setFormData({
        first_name: dmeUser?.dmeinfo?.first_name || "",
        last_name: dmeUser?.dmeinfo?.last_name || "",
        email: dmeUser?.dmeinfo?.email || "",
        mobile_number: dmeUser?.dmeinfo?.mobile_number || "",
        pten_number: dmeUser?.dmeinfo?.pten_number || "",
        city: dmeUser?.dmeinfo?.city || "",
        state: dmeUser?.dmeinfo?.state || "",
        insurance_number: dmeUser?.dmeinfo?.insurance_number || "",
        license_number: dmeUser?.dmeinfo?.license_number || "",
        insurance_cover: dmeUser?.dmeinfo?.insurance_cover || "",
        npi: dmeUser?.dmeinfo?.npi || "",
        license_file: null,
        insurance_file: null,
      })
      const populatedData = {
        first_name: dmeUser?.dmeinfo?.first_name || "",
        last_name: dmeUser?.dmeinfo?.last_name || "",
        email: dmeUser?.dmeinfo?.email || "",
        mobile_number: dmeUser?.dmeinfo?.mobile_number || "",
        pten_number: dmeUser?.dmeinfo?.pten_number || "",
        city: dmeUser?.dmeinfo?.city || "",
        state: dmeUser?.dmeinfo?.state || "",
        insurance_number: dmeUser?.dmeinfo?.insurance_number || "",
        license_number: dmeUser?.dmeinfo?.license_number || "",
        insurance_cover: dmeUser?.dmeinfo?.insurance_cover || "",
        npi: dmeUser?.dmeinfo?.npi || "",
        license_file: null,
        insurance_file: null,
      }
      setInitialData(populatedData); // store original copy
      setPreviewLicense(dmeUser?.dmeinfo?.license_file || null);
      setPreviewInsurance(dmeUser?.dmeinfo?.insurance_file || null);

      if (dmeUser?.dmeinfo?.state) {
        const citiesForState = stateCities?.countries?.USA?.[dmeUser.dmeinfo.state] || [];
        setAvailableCities(citiesForState);
      }
    }
  }, [dmeUser, stateCities]);

  // ---------- Helpers for controlled inputs ----------
  const handleStateChange = (state) => {
    setFormData((prev) => ({ ...prev, state, city: "" }));
    const citiesForState = stateCities?.countries?.USA?.[state] || [];
    setAvailableCities(citiesForState);
  };

  const cleanLeadingSpace = (name, value) => {
    // Trim only for these text fields
    const trimFields = ["first_name", "last_name", "city", "state", "insurance_cover"];
    if (trimFields.includes(name)) return value.replace(/^\s+/g, "");
    return value;
  };

  // Restrict by field
  const sanitizeByField = (name, value) => {
    if (name === "npi") {
      return value.replace(/\D/g, "").slice(0, 10); // digits only, max 10
    }
    if (name === "pten_number") {
      return value.replace(/[^A-Za-z0-9]/g, "").slice(0, 10); // alnum, max 10
    }
    if (name === "insurance_number") {
      return value.replace(/[^A-Za-z0-9-]/g, "").slice(0, 15); // alnum or -, max 15
    }
    if (name === "license_number") {
      return value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12); // alnum, max 12
    }
    return value;
  };

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;
    value = cleanLeadingSpace(name, value);
    value = sanitizeByField(name, value);

    if (name === "state") {
      handleStateChange(value);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    // Clear error as user types a valid string
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, mobile_number: value }));
    if (errors.mobile_number) {
      setErrors((prev) => ({ ...prev, mobile_number: undefined }));
    }
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2000000) {
      toast.error("File too large (max 2MB)");
      return;
    }

    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      toast.error("Unsupported format (JPEG, PNG, PDF)");
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: file }));

    const reader = new FileReader();
    reader.onloadend = () => {
      if (field === "license_file") setPreviewLicense(reader.result);
      else setPreviewInsurance(reader.result);
    };
    reader.readAsDataURL(file);

    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // ✅ Check if no changes made
    const isSame = Object.keys(formData).every((key) => {
      if (key === "license_file" || key === "insurance_file") {
        return formData[key] === null; // only check if user uploaded new file
      }
      return formData[key] === initialData[key];
    });

    if (isSame) {
      toast.error("No changes detected to update");
      return;
    }
    // Validate via Yup
    try {
      await validationSchema.validate(formData, { abortEarly: false });
      setErrors({});
    } catch (validationError) {
      const nextErrors = {};
      if (validationError.inner?.length) {
        validationError.inner.forEach((err) => {
          if (!nextErrors[err.path]) nextErrors[err.path] = err.message;
        });
      } else if (validationError.path) {
        nextErrors[validationError.path] = validationError.message;
      }
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    // Build FormData
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) formDataToSend.append(key, value);
    });

    updateMutate(
      { id, data: formDataToSend },
      {
        onSuccess: () => {
          // toast.success("DME Agency updated successfully!");
          if (detail?.is_admin) navigate("/admin/dme-agency");
          else if (detail?.is_superadmin) navigate("/superadmin/dme-agency");
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || "Failed to update Agency");
        },
      }
    );
  };

  if (isFetching) return <Loader style="h-full" />;

  const states = stateCities?.countries?.USA
    ? Object.keys(stateCities.countries.USA)
    : [];

  const inputBase =
    "w-full p-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500";
  const errorBorder = "border-red-500";
  const normalBorder = "border-gray-200";

  return (
    <div className="w-[95%] mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Update DME Agency</h1>
      <div className="flex items-center text-sm text-gray-600 mb-6">
        <span>DME Agency</span>
        <span className="mx-2">{">"}</span>
        <span>Update DME Agency</span>
      </div>

      {error && (
        <div className="text-red-500 mb-4">
          {error?.response?.data?.message || "An error occurred"}
        </div>
      )}

      {fetchError && (
        <div className="text-red-500 mb-4">Failed to load user data</div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-sm border border-gray-100"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Company Name */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">Company Name</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className={`${inputBase} ${errors.first_name ? errorBorder : normalBorder}`}
              required
            />
            {errors.first_name && (
              <div className="text-red-500 text-xs mt-1">{errors.first_name}</div>
            )}
          </div>

          {/* Email */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`${inputBase} ${errors.email ? errorBorder : normalBorder}`}
              required
            />
            {errors.email && (
              <div className="text-red-500 text-xs mt-1">{errors.email}</div>
            )}
          </div>

          {/* Mobile Number */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1 w-full max-w-2xl">
              Mobile Number
            </label>
            <PhoneInput
              country={"us"}
              value={formData.mobile_number}
              onChange={handlePhoneChange}
              inputProps={{
                name: "mobile_number",
                required: true,
              }}
              inputClass={`!w-full !h-12 text-base p-3 border ${errors.mobile_number ? "border-red-500" : "border-gray-200"
                } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              containerClass="react-tel-input"
            />
            {errors.mobile_number && (
              <div className="text-red-500 text-xs mt-1">{errors.mobile_number}</div>
            )}
          </div>

          {/* PTEN Number */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">PTEN Number</label>
            <input
              type="text"
              name="pten_number"
              value={formData.pten_number}
              onChange={handleChange}
              maxLength={10}
              placeholder="4–10 alphanumeric"
              className={`${inputBase} ${errors.pten_number ? errorBorder : normalBorder}`}
            />
            {errors.pten_number && (
              <div className="text-red-500 text-xs mt-1">{errors.pten_number}</div>
            )}
          </div>

          {/* NPI Number */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">NPI Number</label>
            <input
              type="text"
              name="npi"
              value={formData.npi}
              onChange={handleChange}
              inputMode="numeric"
              maxLength={10}
              placeholder=""
              className={`${inputBase} ${errors.npi ? errorBorder : normalBorder}`}
            />
            {errors.npi && (
              <div className="text-red-500 text-xs mt-1">{errors.npi}</div>
            )}
          </div>

          {/* State */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">State</label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              className={`${inputBase} ${errors.state ? errorBorder : normalBorder}`}
              required
            >
              <option value="">Select State</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            {errors.state && (
              <div className="text-red-500 text-xs mt-1">{errors.state}</div>
            )}
          </div>

          {/* City */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">City</label>
            <select
              name="city"
              value={formData.city}
              onChange={handleChange}
              className={`${inputBase} ${errors.city ? errorBorder : normalBorder}`}
              required
              disabled={!formData.state}
            >
              <option value="">{formData.state ? "Select City" : "Select State first"}</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {errors.city && (
              <div className="text-red-500 text-xs mt-1">{errors.city}</div>
            )}
          </div>

          {/* Insurance Number */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">Insurance Number</label>
            <input
              type="text"
              name="insurance_number"
              value={formData.insurance_number}
              onChange={handleChange}
              maxLength={15}
              placeholder=""
              className={`${inputBase} ${errors.insurance_number ? errorBorder : normalBorder}`}
            />
            {errors.insurance_number && (
              <div className="text-red-500 text-xs mt-1">{errors.insurance_number}</div>
            )}
          </div>

          {/* License Number */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">License Number</label>
            <input
              type="text"
              name="license_number"
              value={formData.license_number}
              onChange={handleChange}
              maxLength={12}
              placeholder="6–12 alphanumeric"
              className={`${inputBase} ${errors.license_number ? errorBorder : normalBorder}`}
            />
            {errors.license_number && (
              <div className="text-red-500 text-xs mt-1">{errors.license_number}</div>
            )}
          </div>

          {/* Insurance Cover */}
          <div className="mb-1">
            <label className="block text-sm text-gray-600 mb-1">Insurance Cover</label>
            <select
              name="insurance_cover"
              value={formData.insurance_cover}
              onChange={handleChange}
              className={`${inputBase} ${errors.insurance_cover ? errorBorder : normalBorder}`}
            >
              <option value="">Select Insurance Type</option>
              {insuranceOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.insurance_cover && (
              <div className="text-red-500 text-xs mt-1">{errors.insurance_cover}</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* License File Upload */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Upload License</label>
            <input
              type="file"
              id="licenseFile"
              onChange={(e) => handleFileChange(e, "license_file")}
              className="hidden"
              accept="image/jpeg,image/png,application/pdf"
            />
            <label
              htmlFor="licenseFile"
              className="border border-dashed border-blue-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
            >
              {previewLicense ? (
                // If it's a PDF URL/file, you may want to render an icon; <img> will fail on PDF
                typeof previewLicense === "string" && previewLicense.endsWith(".pdf") ? (
                  <div className="h-20 mb-3 flex items-center">PDF preview not available</div>
                ) : (
                  <img src={previewLicense} alt="License preview" className="h-20 mb-3 object-contain" />
                )
              ) : (
                <div className="bg-blue-600 rounded-full p-2 mb-3">
                  <GrDocumentUpload className="w-5 h-5 text-white" />
                </div>
              )}
              <p className="text-sm text-center mb-1">
                Drag & Drop or <span className="text-blue-600">choose file</span> to upload
              </p>
              <p className="text-xs text-gray-500">Supported formats: JPEG, PNG, PDF (max 2MB)</p>
            </label>
            {errors.license_file && (
              <div className="text-red-500 text-xs mt-1">{errors.license_file}</div>
            )}
          </div>

          {/* Insurance File Upload */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Upload Insurance Doc</label>
            <input
              type="file"
              id="insuranceFile"
              onChange={(e) => handleFileChange(e, "insurance_file")}
              className="hidden"
              accept="image/jpeg,image/png,application/pdf"
            />
            <label
              htmlFor="insuranceFile"
              className="border border-dashed border-blue-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
            >
              {previewInsurance ? (
                typeof previewInsurance === "string" && previewInsurance.endsWith(".pdf") ? (
                  <div className="h-20 mb-3 flex items-center">PDF preview not available</div>
                ) : (
                  <img src={previewInsurance} alt="Insurance preview" className="h-20 mb-3 object-contain" />
                )
              ) : (
                <div className="bg-blue-600 rounded-full p-2 mb-3">
                  <GrDocumentUpload className="w-5 h-5 text-white" />
                </div>
              )}
              <p className="text-sm text-center mb-1">
                Drag & Drop or <span className="text-blue-600">choose file</span> to upload
              </p>
              <p className="text-xs text-gray-500">Supported formats: JPEG, PNG, PDF (max 2MB)</p>
            </label>
            {errors.insurance_file && (
              <div className="text-red-500 text-xs mt-1">{errors.insurance_file}</div>
            )}
          </div>
        </div>

        <div className="flex justify-end mt-8 space-x-4">
          <NavLink
            to={detail?.is_admin ? "/admin/dme-agency" : "/superadmin/dme-agency"}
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
            className={`px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${isLoading ? "opacity-70 cursor-not-allowed" : ""
              }`}
          >
            {isLoading ? "Updating..." : "Update DME Agency"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateDMEUser;
