import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useGETALLCATEGORY } from "../Services/useGETALLCATEGORY";
import useADDPRODUCTS from "../Services/useADDPRODUCTS";
import { GrDocumentUpload } from "react-icons/gr";
import namer from "color-namer";
import { toast } from "react-hot-toast";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { IoIosArrowForward } from "react-icons/io";

const AddNewProducts = () => {
  const [detail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });

  const navigate = useNavigate();
  const { mutate } = useADDPRODUCTS();
  const { data, isLoading, isError } = useGETALLCATEGORY();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subcategories, setSubcategories] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .required("Product name is required")
      .matches(/^[A-Za-z\s]+$/, "Product name must contain only letters and spaces")
      .test(
        "no-leading-space",
        "Name cannot start or end with spaces",
        (value) => !value || value === value.trim()
      ),
    category: Yup.string().required("Category is required"),
    subcategory: Yup.string().required("Subcategory is required"),
    length: Yup.number()
      .required("Length is required")
      .positive("Length must be positive")
      .typeError("Length must be a number")
      .max(9999999.99, "Length must be at most 7 digits")
      .test(
        "decimal-places",
        "Length can have up to 2 decimal places",
        (value) => value === undefined || value === null || /^\d{1,7}(\.\d{1,2})?$/.test(value)
      ),
    capacity: Yup.number()
      .required("Weight Capacity is required")
      .positive("Capacity must be positive")
      .typeError("Capacity must be a number")
      .integer("Capacity must be a whole number")
      .max(9999999, "Capacity must be at most 7 digits"),
    manufacturer: Yup.string()
      .required("Manufacturer is required")
      .matches(/^[A-Za-z\s]+$/, "Manufacturer must contain only letters")
      .test(
        "no-leading-space",
        "Manufacturer cannot start or end with spaces",
        (value) => !value || value === value.trim()
      ),
    height: Yup.number()
      .required("Height is required")
      .positive("Height must be positive")
      .typeError("Height must be a number")
      .max(9999999.99, "Height must be at most 7 digits")
      .test(
        "decimal-places",
        "Height can have up to 2 decimal places",
        (value) => value === undefined || value === null || /^\d{1,7}(\.\d{1,2})?$/.test(value)
      ),
    width: Yup.number()
      .required("Width is required")
      .positive("Width must be positive")
      .typeError("Width must be a number")
      .max(9999999.99, "Width must be at most 7 digits")
      .test(
        "decimal-places",
        "Width can have up to 2 decimal places",
        (value) => value === undefined || value === null || /^\d{1,7}(\.\d{1,2})?$/.test(value)
      ),
    price: Yup.number()
      .required("Price is required")
      .positive("Price must be positive")
      .typeError("Price must be a number")
      .max(99999.99, "Price must be at most 5 digits")
      .test(
        "decimal-places",
        "Price can have up to 2 decimal places",
        (value) => value === undefined || value === null || /^\d{1,5}(\.\d{1,2})?$/.test(value)
      ),
    description: Yup.string().required("Description is required"),
    product_image: Yup.array()
      .min(1, "At least one image is required")
      .required("Product images are required"),
    is_active: Yup.boolean().required("Status is required"),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      category: "",
      subcategory: "",
      length: "",
      capacity: "",
      manufacturer: "",
      height: "",
      width: "",
      price: "",
      description: "",
      product_image: [],
      is_active: true,
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        const formData = new FormData();
        
        // Append all fields to FormData
        Object.entries(values).forEach(([key, value]) => {
          if (key === "product_image") {
            value.forEach((file) => formData.append("product_image", file));
          } else if (value !== null && value !== undefined) {
            formData.append(key, value);
          }
        });

        mutate(formData, {
          onSuccess: () => {
            toast.success("Product added successfully!");
            navigate(
              detail?.is_admin
                ? "/admin/products"
                : detail?.is_dfc
                ? "/agency/products"
                : detail?.is_superadmin
                ? "/superadmin/products"
                : "/dme/products"
            );
          },
          onError: (error) => {
            toast.error(
              error?.response?.data?.message ||
                "Failed to add product. Please try again."
            );
          },
        });
      } catch (error) {
        toast.error("An unexpected error occurred");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      formik.setFieldValue("product_image", files);
      setImagePreviews(files.map((file) => URL.createObjectURL(file)));
    }
  };

  const handleCategoryChange = (e) => {
    const selectedCategory = data?.find(
      (category) => category?.id === parseInt(e.target.value)
    );
    setSubcategories(selectedCategory?.subcategories || []);
    formik.setFieldValue("category", e.target.value);
    formik.setFieldValue("subcategory", "");
  };

  // Input handler to restrict input based on field type
  const handleNumericInput = (e, fieldName, maxDigits, decimalPlaces = 0) => {
    const value = e.target.value;
    
    // Allow only numbers and optionally decimal point
    if (decimalPlaces > 0) {
      if (!/^\d*\.?\d*$/.test(value) || 
          (value.includes('.') && value.split('.')[1]?.length > decimalPlaces)) {
        return;
      }
    } else {
      if (!/^\d*$/.test(value)) {
        return;
      }
    }
    
    // Check total digits (including decimal part)
    const numericValue = decimalPlaces > 0 ? parseFloat(value || 0) : parseInt(value || 0);
    if (value && numericValue > Math.pow(10, maxDigits) - 1) {
      return;
    }
    
    formik.setFieldValue(fieldName, value);
  };

  if (isLoading) return <div>Loading categories...</div>;
  if (isError) return <div>Error loading categories</div>;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="flex flex-col items-start px-12 pt-6">
        <h1 className="text-2xl font-bold">Add New Product</h1>
        <nav className="flex items-center mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
          <div className="hover:text-gray-900 transition-colors">Products</div>
          <IoIosArrowForward className="mx-1 sm:mx-2 text-gray-400" />
          <span className="text-gray-500">Add New Product</span>
        </nav>
      </div>

      <form
        onSubmit={formik.handleSubmit}
        className="w-[95%] mx-auto mt-10 bg-white shadow-md rounded-lg p-8"
      >
        {/* Product Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Product Name
            </label>
            <input
              type="text"
              name="name"
              className="w-full border rounded-md p-3 outline-none"
              maxLength={50}
              value={formik.values.name}
              onChange={(e) => {
                // Only allow letters and spaces
                const filteredValue = e.target.value.replace(/[^A-Za-z\s]/g, "");
                const trimmedValue = filteredValue.startsWith(" ")
                  ? filteredValue.trimStart()
                  : filteredValue;
                formik.setFieldValue("name", trimmedValue);
              }}
              onBlur={(e) => {
                formik.setFieldValue("name", e.target.value.trim());
                formik.handleBlur(e);
              }}
            />
            {formik.touched.name && formik.errors.name && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.name}
              </div>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Category
            </label>
            <select
              name="category"
              className="w-full border rounded-md p-[0.889em] outline-none"
              onChange={handleCategoryChange}
              value={formik.values.category}
              onBlur={formik.handleBlur}
            >
              <option value="">Select Category</option>
              {data?.map(
                (category) =>
                  category?.is_active && (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  )
              )}
            </select>
            {formik.touched.category && formik.errors.category && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.category}
              </div>
            )}
          </div>

          {/* Subcategory */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Subcategory
            </label>
            <select
              name="subcategory"
              className="w-full border rounded-md p-[0.889em] outline-none"
              value={formik.values.subcategory}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={!formik.values.category}
            >
              <option value="">Select Subcategory</option>
              {subcategories
                ?.filter((subcategory) => subcategory?.is_active)
                .map((subcategory) => (
                  <option key={subcategory.id} value={subcategory.id}>
                    {subcategory.name}
                  </option>
                ))}
            </select>
            {formik.touched.subcategory && formik.errors.subcategory && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.subcategory}
              </div>
            )}
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Price ($)
            </label>
            <input
              type="text"
              name="price"
              className="w-full border rounded-md p-3 outline-none"
              value={formik.values.price}
              onChange={(e) => handleNumericInput(e, "price", 5, 2)}
              onBlur={formik.handleBlur}
            />
            {formik.touched.price && formik.errors.price && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.price}
              </div>
            )}
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Weight Capacity (lb)
            </label>
            <input
              type="text"
              name="capacity"
              className="w-full border rounded-md p-3 outline-none"
              value={formik.values.capacity}
              onChange={(e) => handleNumericInput(e, "capacity", 7)}
              onBlur={formik.handleBlur}
            />
            {formik.touched.capacity && formik.errors.capacity && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.capacity}
              </div>
            )}
          </div>

          {/* Manufacturer */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Manufacturer
            </label>
            <input
              type="text"
              name="manufacturer"
              className="w-full border rounded-md p-3 outline-none"
              value={formik.values.manufacturer}
              onChange={(e) => {
                const filteredValue = e.target.value.replace(/[^A-Za-z\s]/g, "");
                const trimmedValue = filteredValue.startsWith(" ")
                  ? filteredValue.trimStart()
                  : filteredValue;
                formik.setFieldValue("manufacturer", trimmedValue);
              }}
              onBlur={(e) => {
                formik.setFieldValue("manufacturer", e.target.value.trim());
                formik.handleBlur(e);
              }}
            />
            {formik.touched.manufacturer && formik.errors.manufacturer && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.manufacturer}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 md:col-span-2">
            {/* Height */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Height (Inches)
              </label>
              <input
                type="text"
                name="height"
                className="w-full border rounded-md p-3 outline-none"
                value={formik.values.height}
                onChange={(e) => handleNumericInput(e, "height", 7, 2)}
                onBlur={formik.handleBlur}
              />
              {formik.touched.height && formik.errors.height && (
                <div className="text-red-500 text-sm mt-1">
                  {formik.errors.height}
                </div>
              )}
            </div>

            {/* Length */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Length (Inches)
              </label>
              <input
                type="text"
                name="length"
                className="w-full border rounded-md p-3 outline-none"
                value={formik.values.length}
                onChange={(e) => handleNumericInput(e, "length", 7, 2)}
                onBlur={formik.handleBlur}
              />
              {formik.touched.length && formik.errors.length && (
                <div className="text-red-500 text-sm mt-1">
                  {formik.errors.length}
                </div>
              )}
            </div>

            {/* Width */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Width (Inches)
              </label>
              <input
                type="text"
                name="width"
                className="w-full border rounded-md p-3 outline-none"
                value={formik.values.width}
                onChange={(e) => handleNumericInput(e, "width", 7, 2)}
                onBlur={formik.handleBlur}
              />
              {formik.touched.width && formik.errors.width && (
                <div className="text-red-500 text-sm mt-1">
                  {formik.errors.width}
                </div>
              )}
            </div>
          </div>

          {/* Active / Inactive Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Status
            </label>
            <div className="flex items-center justify-between p-[0.889em] border rounded-md mt-2">
              <label className="font-normal">
                {formik.values.is_active ? "Active" : "Inactive"}
              </label>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formik.values.is_active}
                  onChange={() => {
                    formik.setFieldValue("is_active", !formik.values.is_active);
                  }}
                  onBlur={formik.handleBlur}
                  className="sr-only"
                />
                <div
                  className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                    formik.values.is_active ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`absolute top-[2px] left-[2px] bg-white w-5 h-5 rounded-full shadow transform transition-transform duration-300 ${
                      formik.values.is_active ? "translate-x-5" : ""
                    }`}
                  ></div>
                </div>
              </label>
            </div>
          </div>
          {formik.touched.is_active && formik.errors.is_active && (
            <div className="text-red-500 text-sm mt-1">
              {formik.errors.is_active}
            </div>
          )}
        </div>

        {/* Description Editor */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-2">
            Description
          </label>
          <ReactQuill
            theme="snow"
            name="description"
            value={formik.values.description || ""}
            onChange={(content) => {
              formik.setFieldValue("description", content);
            }}
            onBlur={() => formik.setFieldTouched("description", true)}
            className="bg-white h-[150px] mb-12"
          />
          {formik.touched.description && formik.errors.description && (
            <div className="text-red-500 text-sm mt-1">
              {formik.errors.description}
            </div>
          )}
        </div>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block text-sm font-normal text-gray-700 mb-2">
            Product Images
          </label>
          <div className="border-2 border-dashed p-6 rounded-md border-gray-300 flex flex-col md:flex-row gap-6">
            {/* Left Section - Upload */}
            <div className="relative flex-1 flex items-center justify-center flex-col space-y-2 border-r md:border-r-2 border-gray-200 pr-4">
              <input
                type="file"
                name="product_image"
                accept="image/*"
                onChange={handleImageChange}
                multiple
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />
              {/* Validation error */}
              {formik.touched.product_image && formik.errors.product_image && (
                <div className="text-red-500 text-sm mt-1">
                  {formik.errors.product_image}
                </div>
              )}
              <GrDocumentUpload className="text-blue-600 text-3xl" />
              <p className="text-sm text-center text-gray-500">
                Drag & Drop or{" "}
                <span className="text-blue-500">Choose Files</span> to Upload
              </p>
              <p className="text-xs text-gray-400">
                Supported formats: JPEG, PNG (Max 5MB each)
              </p>
            </div>

            {/* Right Section - Previews */}
            <div className="flex-1 flex flex-wrap items-center justify-center gap-4">
              {imagePreviews.length > 0 ? (
                imagePreviews?.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Preview ${index}`}
                    className="max-h-60 max-w-full object-contain"
                  />
                ))
              ) : (
                <p className="text-gray-400 text-sm">No images selected</p>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-6">
          <button
            type="button"
            className="text-gray-700 bg-gray-200 border px-6 py-2 rounded-md text-sm hover:bg-gray-300 transition-colors"
            onClick={() =>
              navigate(
                detail?.is_admin
                  ? "/admin/products"
                  : detail?.is_dfc
                  ? "/agency/products"
                  : detail?.is_superadmin
                  ? "/superadmin/products"
                  : "/dme/products"
              )
            }
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`bg-blue-500 text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors ${
              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? "Adding Product..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddNewProducts;