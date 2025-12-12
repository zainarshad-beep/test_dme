import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useUpdateProduct from "../Services/Products/useUpdateProduct";
import useGetSingleProduct from "../Services/Products/useGetSingleProduct";
import { GrDocumentUpload } from "react-icons/gr";
import useGETALLCATEGORY from "../Services/useGETALLCATEGORY";
import Loader from "../Components/Loader";
import { toast } from "react-hot-toast";
import namer from "color-namer";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { IoIosArrowForward } from "react-icons/io";

const UpdateProduct = () => {
  const [detail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  
  const { id } = useParams();
  const {
    data: product,
    isLoading,
    isError: productError,
  } = useGetSingleProduct(id);

  const { updateProduct, loading, error } = useUpdateProduct();
  const { data: categories, isLoading: categoriesLoading } = useGETALLCATEGORY();
  const navigate = useNavigate();
  
  const [originalData, setOriginalData] = useState(null);
  const [colorName, setColorName] = useState("");
  const [subcategories, setSubcategories] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  const [formData, setFormData] = useState({
    id,
    name: "",
    category: "",
    subcategory: "",
    length: "",
    capacity: "",
    height: "",
    manufacturer: "",
    width: "",
    description: "",
    product_image: null,
    price: "",
    is_active: true,
  });

  useEffect(() => {
    if (product) {
      const mappedData = {
        id,
        name: product.name || "",
        category: product.category?.id || product.category || "",
        subcategory: product.subcategory?.id || product.subcategory || "",
        length: product.length || "",
        capacity: product.capacity || "",
        height: product.height || "",
        manufacturer: product.manufacturer || "",
        width: product.width || "",
        description: product.description || "",
        price: product.price || "",
        is_active: product.is_active ?? true,
      };
      
      setFormData(mappedData);
      setOriginalData(mappedData);
      
      // Set color and color name if color exists in product
      if (product.color) {
        const names = namer(product.color);
        setColorName(names.ntc[0]?.name || "Custom Color");
      }
      
      setExistingImage(product.product_image);
      setImagePreview(product.product_image);
    }
  }, [product, id]);

  useEffect(() => {
    if (formData.category && categories) {
      const selectedCategory = categories.find(
        (category) => category.id === parseInt(formData.category)
      );
      setSubcategories(selectedCategory?.subcategories || []);
    }
  }, [formData.category, categories]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "product_image" && files?.[0]) {
      const file = files[0];
      setFormData((prevData) => ({ ...prevData, product_image: file }));
      setImagePreview(URL.createObjectURL(file));
    } else {
      setFormData((prevData) => ({ ...prevData, [name]: value }));
    }
  };

  const handleDescriptionChange = (value) => {
    setFormData((prevData) => ({ ...prevData, description: value }));
  };

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setFormData((prevData) => ({ 
      ...prevData, 
      category: categoryId,
      subcategory: "" 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if changes were made
    const hasChanges = Object.keys(formData).some((key) => {
      if (key === "product_image") return formData.product_image instanceof File;
      return formData[key] !== originalData[key];
    });

    if (!hasChanges) {
      toast.error("No changes detected to update");
      return;
    }
    
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "product_image") {
        if (value instanceof File) {
          data.append(key, value);
        }
      } else if (value !== null && value !== undefined) {
        data.append(key, value);
      }
    });

    try {
      await updateProduct(data);
      toast.success("Product updated successfully!");
      navigate(
        detail?.is_admin
          ? "/admin/products"
          : detail?.is_dfc
          ? "/agency/products"
          : detail?.is_superadmin
          ? "/superadmin/products"
          : "/dme/products"
      );
    } catch (err) {
      toast.error(error?.response?.data?.message || "Failed to update product");
    }
  };

  const handleCancel = () => {
    navigate(
      detail?.is_admin
        ? "/admin/products"
        : detail?.is_dfc
        ? "/agency/products"
        : detail?.is_superadmin
        ? "/superadmin/products"
        : "/dme/products"
    );
  };

  if (isLoading || categoriesLoading) {
    return <Loader style="h-full" />;
  }

  if (productError) {
    return <div>Error loading product data</div>;
  }

  return (
    <div className="">
      <div className="flex flex-col items-start px-12 py-6">
        <h1 className="text-2xl font-bold">Update Product</h1>
        <nav className="flex items-center mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
          <div className="hover:text-gray-900 transition-colors">Products</div>
          <IoIosArrowForward className="mx-1 sm:mx-2 text-gray-400" />
          <span className="text-gray-500">Update Product</span>
        </nav>
      </div>
      
      <main className="bg-white border border-gray-300 rounded-lg shadow-md w-[95%] mx-auto p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border rounded-md p-3 outline-none"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleCategoryChange}
                className="w-full border rounded-md p-3 outline-none"
                required
              >
                <option value="">Select Category</option>
                {categories?.map(
                  (category) =>
                    category?.is_active && (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    )
                )}
              </select>
            </div>

            {/* Subcategory */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Subcategory *
              </label>
              <select
                name="subcategory"
                value={formData.subcategory}
                onChange={handleChange}
                className="w-full border rounded-md p-3 outline-none"
                required
                disabled={!formData.category}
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
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Price ($) *
              </label>
              <input
                type="number"
                name="price"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={handleChange}
                className="w-full border rounded-md p-3 outline-none"
                required
              />
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Weight Capacity (lb) *
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                className="w-full border rounded-md p-3 outline-none"
                required
              />
            </div>

            {/* Manufacturer */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Manufacturer *
              </label>
              <input
                type="text"
                name="manufacturer"
                value={formData.manufacturer}
                onChange={(e) => {
                  const filteredValue = e.target.value.replace(/[^A-Za-z\s]/g, "");
                  const trimmedValue = filteredValue.startsWith(" ")
                    ? filteredValue.trimStart()
                    : filteredValue;
                  handleChange({
                    target: { name: "manufacturer", value: trimmedValue },
                  });
                }}
                className="w-full border rounded-md p-3 outline-none"
                required
              />
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-3 gap-4 md:col-span-2">
              {/* Height */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Height (Inches)
                </label>
                <input
                  type="number"
                  name="height"
                  step="0.01"
                  min="0"
                  value={formData.height}
                  onChange={handleChange}
                  className="w-full border rounded-md p-3 outline-none"
                />
              </div>

              {/* Length */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Length (Inches)
                </label>
                <input
                  type="number"
                  name="length"
                  step="0.01"
                  min="0"
                  value={formData.length}
                  onChange={handleChange}
                  className="w-full border rounded-md p-3 outline-none"
                />
              </div>

              {/* Width */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Width (Inches)
                </label>
                <input
                  type="number"
                  name="width"
                  step="0.01"
                  min="0"
                  value={formData.width}
                  onChange={handleChange}
                  className="w-full border rounded-md p-3 outline-none"
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Status
              </label>
              <div className="flex items-center justify-between p-3 border rounded-md mt-2">
                <label className="font-normal">
                  {formData.is_active ? "Active" : "Inactive"}
                </label>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        is_active: !prev.is_active,
                      }))
                    }
                    className="sr-only"
                  />
                  <div
                    className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                      formData.is_active ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`absolute top-[2px] left-[2px] bg-white w-5 h-5 rounded-full shadow transform transition-transform duration-300 ${
                        formData.is_active ? "translate-x-5" : ""
                      }`}
                    ></div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Description Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Description *
            </label>
            <ReactQuill
              theme="snow"
              value={formData.description || ""}
              onChange={handleDescriptionChange}
              className="bg-white h-[150px] mb-12"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-normal text-gray-700 mb-2">
              Product Image
            </label>
            <div className="border-2 border-dashed p-6 rounded-md border-gray-300 flex flex-col md:flex-row gap-6">
              {/* Upload Section */}
              <div className="relative flex-1 flex items-center justify-center flex-col space-y-2 border-r md:border-r-2 border-gray-200 pr-4">
                <input
                  type="file"
                  name="product_image"
                  accept="image/*"
                  onChange={handleChange}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
                <GrDocumentUpload className="text-blue-600 text-3xl" />
                <p className="text-sm text-center text-gray-500">
                  Drag & Drop or{" "}
                  <span className="text-blue-500">Choose File</span> to Upload
                </p>
                <p className="text-xs text-gray-400">
                  Supported formats: JPEG, PNG (Max 5MB)
                </p>
              </div>

              {/* Preview Section */}
              <div className="flex-1 flex items-center justify-center">
                {imagePreview || existingImage ? (
                  <img
                    src={imagePreview || existingImage}
                    alt="Product preview"
                    className="max-h-60 object-contain"
                  />
                ) : (
                  <p className="text-gray-400 text-sm">No image selected</p>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-6">
            <button
              type="button"
              className="text-gray-700 bg-gray-200 border px-6 py-2 rounded-md text-sm hover:bg-gray-300 transition-colors"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`bg-blue-500 text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Updating Product..." : "Update Product"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default UpdateProduct;