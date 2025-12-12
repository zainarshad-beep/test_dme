import { useState } from "react";
import { GrDocumentUpload } from "react-icons/gr";
import { NavLink, useNavigate } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { FiXCircle } from "react-icons/fi";
import toast from "react-hot-toast";
import { Formik, Field, Form, ErrorMessage } from "formik";
import { addsubCategorySchema } from "../schemas/ValidationSchema";
import useAddsubCategories from "../Services/useAddSubCategories";
import { useGETALLCATEGORY } from "../Services/useGETALLCATEGORY";

const AddNewSubCategory = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [FieldError, setFieldError] = useState(null);
  const {
    data,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useGETALLCATEGORY();
  const { mutate, isLoading: isSubmitting } = useAddsubCategories();
  const navigate = useNavigate();

  const handleSubmit = (values) => {
    const formData = new FormData();
    formData.append("name", values.subcategoryName);
    formData.append("category", values.categoryName);
    formData.append("image", values.image);

    mutate(formData, {
      onSuccess: () => {
        toast.success("Subcategory added successfully");
        detail?.is_admin && navigate("/admin/subcategories");
        detail?.is_superadmin && navigate("/superadmin/subcategories");
        detail?.is_dfc && navigate("/agency/subcategories");
        detail?.is_dme && navigate("/dme/subcategories");
      },
      onError: (err) => {
        toast.error(err?.response?.data?.name[0] || "Failed to add subcategory"); // error handling
      },
    });
  };

  const handleImageChange = (e, setFieldValue, setFieldError) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.match("image.*")) {
      setFieldValue("image", null);
      setFieldError("image", "Only image files are allowed");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setFieldValue("image", null);
      setFieldError("image", "Image must be less than 3MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFieldValue("image", file);
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (setFieldValue) => {
    setImagePreview(null);
    setFieldValue("image", null);
  };

  // Function to handle subcategory name input with validation
 const handleSubcategoryNameChange = (e, setFieldValue) => {
  let value = e.target.value;

  // Prevent spaces at the start
  if (value.startsWith(" ")) {
    value = value.trimStart();
  }

  // Only allow alphanumeric characters and spaces
  const filteredValue = value.replace(/[^a-zA-Z0-9\s]/g, "");

  // Limit to 64 characters
  const truncatedValue = filteredValue.slice(0, 64);

  setFieldValue("subcategoryName", truncatedValue);
};

  return (
    <div className="min-h-screen bg-gray-50 py-4 md:py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-[95%] mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Add New Subcategory
          </h1>
          <nav className="flex items-center mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
            Subcategories
            <IoIosArrowForward className="mx-1 sm:mx-2 text-gray-400" />
            <span className="text-gray-500">Add New Subcategory</span>
          </nav>
        </div>

        {/* Form Container */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-4 sm:p-6 md:p-8">
            <Formik
              initialValues={{
                subcategoryName: "",
                categoryName: "",
                image: null,
              }}
              validationSchema={addsubCategorySchema}
              onSubmit={handleSubmit}
            >
              {({ setFieldValue }) => (
                <Form className="space-y-4 md:space-y-6">
                  {/* Subcategory Name */}
                  <div>
                    <label
                      htmlFor="subcategoryName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Subcategory Name
                    </label>
                <Field
  type="text"
  id="subcategoryName"
  name="subcategoryName"
  maxLength={50}
  className="block w-full px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150"
  placeholder="Enter subcategory name"
  onChange={(e) => handleSubcategoryNameChange(e, setFieldValue)}
  onBlur={(e) => {
    // Trim whitespace on blur
    setFieldValue("subcategoryName", e.target.value.trim());
  }}
/>
                    <div className="flex justify-between mt-1">
                      <ErrorMessage
                        name="subcategoryName"
                        component="div"
                        className="text-xs sm:text-sm text-red-600"
                      />
                    
                    </div>
                  </div>

                  {/* Category Selection */}
                  <div>
                    <label
                      htmlFor="categoryName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Category Name
                    </label>
                    <Field
                      as="select"
                      name="categoryName"
                      className="block w-full px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                      disabled={categoriesLoading || categoriesError}
                    >
                      <option value="" disabled>
                        {categoriesLoading
                          ? "Loading categories..."
                          : "Select a category"}
                      </option>
                      {data?.map(
                        (category) =>
                          category?.is_active && (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          )
                      )}
                      {/* Always show 'Other' as the last selectable option */}
                      {/* Conditionally render 'Other' only if not already present in data */}
                      {!data?.some(
                        (category) =>
                          category?.is_active &&
                          category?.name?.toLowerCase() === "other"
                      ) && <option value="other">Other</option>}
                    </Field>
                    <ErrorMessage
                      name="categoryName"
                      component="div"
                      className="mt-1 text-xs sm:text-sm text-red-600"
                    />
                    {categoriesError && (
                      <p className="mt-1 text-xs sm:text-sm text-red-600">
                        Failed to load categories
                      </p>
                    )}
                  </div>

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subcategory Image
                    </label>
                    <div className="mt-1">
                      <div className="relative">
                        <input
                          type="file"
                          name="image"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              // Check file size (3MB limit)
                              if (file.size > 3 * 1024 * 1024) {
                                setFieldValue("image", null);
                                setFieldError(
                                  "image",
                                  "Image must be less than 3MB"
                                );
                                setImagePreview(null); // Clear any existing preview
                                e.target.value = ""; // Reset the file input
                                return;
                              }
                              handleImageChange(e, setFieldValue);
                            }
                          }}
                        />
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center hover:border-gray-400 transition duration-150">
                          {imagePreview ? (
                            <div className="relative">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="mx-auto max-h-32 sm:max-h-40 rounded-md object-contain"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  removeImage(setFieldValue);
                                  setFieldError("image", ""); // Clear any existing error
                                }}
                                className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100 transition"
                              >
                                <FiXCircle className="text-red-500 h-4 w-4 sm:h-5 sm:w-5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center">
                              <GrDocumentUpload className="mx-auto h-8 w-8 sm:h-10 sm:w-10 text-gray-400" />
                              <p className="mt-2 text-xs sm:text-sm text-gray-600">
                                <span className="font-medium text-blue-600 hover:text-blue-500">
                                  Click to upload
                                </span>{" "}
                                or drag and drop
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                All image types up to 3MB
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      <ErrorMessage
                        name="image"
                        component="div"
                        className="mt-1 text-xs sm:text-sm text-red-600"
                      />
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 sm:space-x-3 pt-4">
                    <NavLink
                      to={
                        detail?.is_admin
                          ? "/admin/subcategories"
                          : detail?.is_dfc
                          ? "/agency/subcategories"
                          : detail?.is_superadmin
                          ? "/superadmin/subcategories"
                          : "/dme/subcategories"
                      }
                      className="w-full sm:w-auto"
                    >
                      <button
                        type="button"
                        className="w-full sm:w-auto px-4 py-2 sm:px-5 sm:py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150"
                      >
                        Cancel
                      </button>
                    </NavLink>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full sm:w-auto px-4 py-2 sm:px-5 sm:py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ${
                        isSubmitting ? "opacity-75 cursor-not-allowed" : ""
                      }`}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center">
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Adding...
                        </span>
                      ) : (
                        "Add Subcategory"
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddNewSubCategory;