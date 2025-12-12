import React, { useState } from "react";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { GrDocumentUpload } from "react-icons/gr";
import { IoIosArrowForward } from "react-icons/io";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import useAddCategories from "./../Services/useAddCategories";
import Loader from "../Components/Loader";

const AddNewCategory = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [preview, setPreview] = useState(null);

  const {
    mutate: addCategory,
    isLoading,
    isError,
    error,
  } = useAddCategories((newCategory) => {
    queryClient.setQueryData("categories", (oldCategories = []) => [
      newCategory,
      ...oldCategories,
    ]);
    toast.success("Category added successfully!");
    detail?.is_admin && navigate("/admin/categories");
    detail?.is_superadmin && navigate("/superAdmin/categories");
    detail?.is_dfc && navigate("/agency/categories");
    detail?.is_dme && navigate("/dme/categories");

    formik.resetForm();
    setPreview(null);
  });

  const formik = useFormik({
    initialValues: {
      categoryName: "",
      image: "",
    },
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: (values) => {
      let errors = {};

      // Manual validation
      if (!values.categoryName.trim()) {
        errors.categoryName = "Category name is required";
      } else if (!/^[a-zA-Z0-9]+([a-zA-Z0-9 ]*[a-zA-Z0-9]+)?$/.test(values.categoryName.trim())) {
        errors.categoryName = "Category name must be alphanumeric and cannot start or end with spaces";
      } else if (values.categoryName.trim().length > 64) {
        errors.categoryName = "Category name must be at most 64 characters";
      } else if (values.categoryName.startsWith(" ")) {
        errors.categoryName = "Category name cannot start with spaces";
      }

      if (!values.image) {
        errors.image = "Category image is required";
      }

      // If errors exist, set them and stop submit
      if (Object.keys(errors).length > 0) {
        formik.setErrors(errors);
        return;
      }

      // Proceed if valid
      const formData = new FormData();
      formData.append("name", values.categoryName.trim());
      formData.append("image", values.image);
      addCategory(formData);
    },
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        formik.setFieldError("image", "Image must be less than 3MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);

      formik.setFieldValue("image", file);
      formik.setFieldError("image", "");
    }
  };

  // Function to handle category name input with validation
  const handleCategoryNameChange = (e) => {
    const value = e.target.value;
    
    // Prevent spaces at the start
    if (value.startsWith(" ")) {
      return;
    }
    
    // Only allow alphanumeric characters and spaces (but not at start)
    const filteredValue = value.replace(/[^a-zA-Z0-9\s]/g, "");
    
    // Limit to 64 characters
    const truncatedValue = filteredValue.slice(0, 64);
    
    formik.setFieldValue("categoryName", truncatedValue);

    // Clear error if input becomes valid
    if (truncatedValue.trim() && /^[a-zA-Z0-9]+([a-zA-Z0-9 ]*[a-zA-Z0-9]+)?$/.test(truncatedValue.trim())) {
      formik.setFieldError("categoryName", "");
    }
  };

  // Function to handle key press to prevent space at start
  const handleKeyPress = (e) => {
    // Prevent space if the input is empty or cursor is at the start
    if (e.key === " " && (formik.values.categoryName.length === 0 || e.target.selectionStart === 0)) {
      e.preventDefault();
    }
  };

  if (isLoading) {
    return <Loader style="h-full" />;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Section */}
      <header>
        <div className="mx-auto px-4 py-6 sm:px-6 lg:px-[7rem]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Add New Category
              </h1>
              <nav className="flex items-center text-sm text-gray-500 mt-1">
                <span className="hover:text-gray-700">Category</span>
                <IoIosArrowForward className="mx-1" />
                <span className="text-gray-600">Add New Category</span>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Main Form Section */}
      <main className="w-[90%] mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-6 sm:p-8">
            <form onSubmit={formik.handleSubmit} className="space-y-6">
              {/* Category Name Field */}
              <div>
                <label
                  htmlFor="categoryName"
                  className="block text-md font-semibold text-gray-700 mb-1"
                >
                  Category Name
                </label>
                <input
                  type="text"
                  id="categoryName"
                  name="categoryName"
                  value={formik.values.categoryName}
                  onChange={handleCategoryNameChange}
                  onKeyPress={handleKeyPress}
                  onFocus={() => {
                    if (!formik.touched.categoryName) {
                      formik.setFieldTouched("categoryName", true, false);
                    }
                  }}
                  onBlur={(e) => {
                    // Trim whitespace on blur
                    formik.setFieldValue("categoryName", e.target.value.trim());
                    formik.handleBlur(e);
                  }}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
                  placeholder="Enter Category Name"
                />
                <div className="flex justify-between mt-1">
                  {formik.touched.categoryName && formik.errors.categoryName ? (
                    <p className="text-sm text-red-600">
                      {formik.errors.categoryName}
                    </p>
                  ) : (
                    <div></div> // Empty div for spacing
                  )}
                 
                </div>
              </div>

              {/* Image Upload Field */}
              <div>
                <label
                  htmlFor="Category Image"
                  className="block text-md font-semibold text-gray-700 mb-1"
                >
                  Category Image
                </label>
                <div className="mt-1">
                  <div className="relative border-2 border-dashed border-gray-300 rounded-lg px-6 py-10 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out">
                    <input
                      type="file"
                      name="image"
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      accept="image/*"
                      onBlur={formik.handleBlur}
                    />
                    {preview ? (
                      <div className="flex flex-col items-center">
                        <img
                          src={preview}
                          alt="Preview"
                          className="max-h-40 rounded-md shadow-sm mb-2"
                        />
                        <p className="text-xs text-gray-500">
                          Click to change image
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <GrDocumentUpload className="mx-auto h-10 w-10 text-gray-400" />
                        <div className="mt-2 flex text-sm text-gray-600">
                          <p className="pl-1">Drag and drop or</p>
                          <span className="ml-1 font-medium text-blue-600 hover:text-blue-500">
                            browse files
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Images up to 3MB
                        </p>
                      </div>
                    )}
                  </div>
                  {formik.touched.image && formik.errors.image && (
                    <p className="mt-1 text-sm text-red-600">
                      {formik.errors.image}
                    </p>
                  )}
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      detail?.is_admin
                        ? "/admin/categories"
                        : detail?.is_dfc
                        ? "/agency/categories"
                        : detail?.is_superadmin
                        ? "/superadmin/categories"
                        : "/dme/categories"
                    )
                  }
                  className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`px-6 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out ${
                    isLoading ? "opacity-75 cursor-not-allowed" : ""
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center">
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
                    "Add Category"
                  )}
                </button>
              </div>

              {/* Error Message */}
              {isError && (
                <div className="rounded-md bg-red-50 p-4 mt-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-red-400"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        {error?.response?.data?.message?.name[0] ||
                          "An error occurred while adding the category"}
                      </h3>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddNewCategory;