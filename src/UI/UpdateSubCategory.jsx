import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GrDocumentUpload } from "react-icons/gr";
import { useGetSingleUbCat } from "../Services/SubCategory/useGetSingleUbCat";
import useUpdateSubCat from "../Services/SubCategory/useUpdateSubCat";
import toast from "react-hot-toast";
import * as Yup from "yup";
import Loader from "../Components/Loader";
import useGETALLCATEGORY from "../Services/useGETALLCATEGORY";
import { IoIosArrowForward } from "react-icons/io";

const UpdateSubCategory = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const { id } = useParams(); // Fetch subcategory ID from the route
  const navigate = useNavigate();
  const [originalData, setOriginalData] = useState(null);
  const { data } = useGETALLCATEGORY();
  const { data: subcategory, isLoading, isError } = useGetSingleUbCat(id);

  useEffect(() => {
    if (subcategory) {
      setCategoryName(subcategory?.name || "");
      setCategoryName1(subcategory?.category || "");
      if (subcategory.image) {
        setImagePreview(subcategory?.image);
      }

      // store original values for comparison
      setOriginalData({
        name: subcategory?.name || "",
        category: subcategory?.category || "",
        image: subcategory?.image || "",
      });
    }
  }, [subcategory]);

  // Custom hooks
  const { updateSubCat, error, loading } = useUpdateSubCat();

  const [categoryName, setCategoryName] = useState("");
  const [categoryName1, setCategoryName1] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [errors, setErrors] = useState({});

  // Populate form fields when subcategory data is fetched
  useEffect(() => {
    if (subcategory) {
      setCategoryName(subcategory?.name || "");
      setCategoryName1(subcategory?.category || "");
      // Ensure the image URL is properly set
      if (subcategory.image) {
        setImagePreview(subcategory?.image);
      }
    }
  }, [subcategory]);

  // Form validation schema
  const validationSchema = Yup.object({
    categoryName: Yup.string()
      .required("Subcategory name is required.")
      .max(35, "Subcategory name should not exceed 35 characters.")
      .test(
        "no-leading-space",
        "Subcategory name cannot start with a space",
        (value) => !value.startsWith(" ")
      ),
    image: Yup.mixed().nullable(),
  });

  const validateForm = () => {
    try {
      validationSchema.validateSync({
        categoryName,
        image: image || imagePreview, // Use existing or new image
      });
      return true;
    } catch (err) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [err.path]: err.message,
      }));
      return false;
    }
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    // Prevent leading spaces
    if (value.startsWith(" ")) {
      setCategoryName(value.trim());
    } else {
      setCategoryName(value);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const isValidFormat = ["image/jpeg", "image/png"].includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024;

      if (!isValidFormat) {
        setErrors((prev) => ({ ...prev, image: "Unsupported file format." }));
        return;
      }

      if (!isValidSize) {
        setErrors((prev) => ({ ...prev, image: "File size exceeds 10MB." }));
        return;
      }

      setImage(file);
      setImagePreview(URL.createObjectURL(file)); // Preview the selected image
      setErrors((prev) => ({ ...prev, image: "" }));
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // ✅ check if there are any changes
    if (
      categoryName === originalData?.name &&
      categoryName1 === originalData?.category &&
      !image // means no new image uploaded
    ) {
      toast.error("No changes detected to update");
      return;
    }

    if (!validateForm()) return;

    // Create FormData
    const formData = new FormData();
    formData.append("pk", id);
    formData.append("name", categoryName);
    formData.append("category", categoryName1);

    if (image) {
      formData.append("image", image);
    }

    try {
      await updateSubCat({ formData });
      navigate(
        detail?.is_admin
          ? "/admin/subcategories"
          : detail?.is_dfc
          ? "/agency/subcategories"
          : detail?.is_superadmin
          ? "/superadmin/subcategories"
          : "/dme/subcategories"
      );
      toast.success("Subcategory updated successfully!");
    } catch (err) {
      console.error("Failed to update subcategory", err);
    }
  };

  if (isLoading) {
    return <Loader style="h-full" />;
  }
  const handleChange = (e) => {
    setCategoryName1(e.target.value);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <header className="flex justify-between px-20 py-6   rounded-md mb-6">
        <div className="mb-6 md:mb-8">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Update Subcategory
          </h1>
          <nav className="flex items-center mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
            <div className="hover:text-gray-900 transition-colors">
              Subcategories
            </div>
            <IoIosArrowForward className="mx-1 sm:mx-2 text-gray-400" />
            <span className="text-gray-500">Update Subcategory</span>
          </nav>
        </div>
      </header>
      <main className="bg-white border border-gray-300 rounded-lg shadow-md w-[90%] mx-auto p-8">
        <form
          encType="multipart/form-data"
          onSubmit={handleSubmit}
          className="space-y-8"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              Subcategory Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={categoryName}
              onChange={handleNameChange}
              className="mt-2 w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Enter subcategory name"
            />
            {errors.categoryName && (
              <p className="text-red-500 text-sm mt-1">{errors.categoryName}</p>
            )}
          </div>
          <div className="relative">
            <label
              htmlFor="category"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Category
            </label>
            <select
              id="category"
              name="category"
              value={categoryName1}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Category</option>
              {data?.flatMap(
                (category) =>
                  category?.is_active && (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  )
              )}
            </select>
          </div>
          <div>
            <p className="text-gray-700 text-lg font-semibold">Upload Photo</p>
            <div className="mt-4">
              <label htmlFor="file-upload" className="w-full cursor-pointer">
                <div className="flex flex-col items-center justify-center gap-4 p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-100 hover:bg-gray-200 transition duration-300">
                  {/* Always show the preview if either imagePreview or subcategory.image_url exists */}
                  {(imagePreview || (subcategory && subcategory.image_url)) && (
                    <div className="mt-4">
                      <img
                        src={imagePreview || subcategory.image_url}
                        alt="Preview"
                        className="w-32 h-32 object-cover border rounded-md"
                      />
                    </div>
                  )}
                  <GrDocumentUpload className="text-blue-600 text-3xl" />
                  <p className="text-sm text-center text-gray-600">
                    Drag & Drop or{" "}
                    <span className="text-blue-500">Choose File</span> to upload
                  </p>
                  <p className="text-xs text-center text-gray-500">
                    Supported formats: JPEG, PNG
                  </p>
                </div>
              </label>
              <input
                type="file"
                id="file-upload"
                name="file"
                onChange={handleImageChange}
                className="hidden"
                accept=".jpg, .jpeg, .png"
              />
            </div>
            {errors.image && (
              <p className="text-red-500 text-sm mt-1">{errors.image}</p>
            )}
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() =>
                navigate(
                  detail?.is_admin
                    ? "/admin/subcategories"
                    : detail?.is_dfc
                    ? "/agency/subcategories"
                    : detail?.is_superadmin
                    ? "/superadmin/subcategories"
                    : "/dme/subcategories"
                )
              }
              className="px-6 py-2 bg-gray-200 rounded-md text-gray-700 font-semibold transition duration-200 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-500 rounded-md text-white font-semibold transition duration-200 hover:bg-blue-600 disabled:bg-blue-300"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update"}
            </button>
          </div>

          {error && (
            <p className="text-red-500 text-center mt-4">{error.message}</p>
          )}
        </form>
      </main>
    </div>
  );
};

export default UpdateSubCategory;
