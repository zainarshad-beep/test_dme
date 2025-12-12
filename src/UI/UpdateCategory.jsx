import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useUpdateCategory from "../Services/Categories/useUpdateCategory";
import { GrDocumentUpload } from "react-icons/gr";
import toast from "react-hot-toast";
import { useGetSIngleCategory } from "../Services/Categories/useGetSIngleCategory";
import Loader from "../Components/Loader";
import { IoIosArrowForward } from "react-icons/io";

const UpdateCategory = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail")); 
    return storedDetail;
  });
  const { id } = useParams();
  const { data: categoryData, isLoading } = useGetSIngleCategory(id);
  const { name: currentName, image: currentImage } = categoryData || {};

  const [categoryName, setCategoryName] = useState(currentName || "");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(currentImage || null);
  const [formError, setFormError] = useState(null); // Fixed syntax and renamed

  const navigate = useNavigate();
  const { updateCategory, error: updateError, loading } = useUpdateCategory(); // Renamed to avoid clash

  useEffect(() => {
    if (categoryData) {
      setCategoryName(categoryData.name || "");
      setPreview(categoryData.image || null);
    }
  }, [categoryData]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Trim name to avoid accidental spaces
    const trimmedName = categoryName.trim();
    // Validation: Empty category name
    if (!trimmedName) {
      setFormError({
        type: "categoryName",
        message: "Category name is required",
      });
      return;
    }

    // Validation: No changes made
    if (trimmedName === currentName && !image) {
      toast.error("No changes detected to update");
      return;
    }

    const formData = new FormData();
    formData.append("pk", id);
    formData.append("name", categoryName);

    if (image) {
      formData.append("image", image);
    }

    updateCategory(formData, {
      onSuccess: () => {
        navigate(
          detail?.is_admin
            ? "/admin/categories"
            : detail?.is_dfc
            ? "/agency/categories"
            : detail?.is_superadmin
            ? `/superadmin/categories`
            : "/dme/categories"
        );
        toast.success("Category updated successfully!");
      },
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setFormError({
          type: "fileSize",
          message: "File size exceeds 3MB limit",
        });
        return;
      }
      if (formError?.type === "fileSize") {
        setFormError(null);
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  if (isLoading) {
    return <Loader style="h-full" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 md:py-10">
      <header className="flex flex-col px-4 md:px-20  py-4 md:py-6  rounded-md mb-4 md:mb-6 ">
        <div className="font-semibold text-base md:text-2xl text-gray-800">
          Update Category
        </div>
        <nav className="flex items-center text-sm text-gray-500 mt-1">
          <span className="hover:text-gray-700">Category</span>
          <IoIosArrowForward className="mx-1" />
          <span className="text-gray-600">Update Category</span>
        </nav>
      </header>

      <main className="bg-white border border-gray-300 rounded-lg shadow-md w-[95%] md:w-[90%] mx-auto p-4 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          <div>
            <p className="text-gray-700 text-base md:text-lg font-semibold">
              Category Name
            </p>
            <div className="mt-1 md:mt-2">
              <input
                type="text"
                value={categoryName}
                onChange={(e) => {
                  if (e.target.value.startsWith(" ")) {
                    setFormError({
                      type: "categoryName",
                      message: "Category name cannot start with a space",
                    });
                    setCategoryName(e.target.value.trimStart());
                  } else {
                    setCategoryName(e.target.value);
                    if (formError?.type === "categoryName") {
                      setFormError(null);
                    }
                  }
                }}
                onBlur={(e) => setCategoryName(e.target.value.trim())}
                className={`w-full p-2 md:p-4 border ${
                  formError?.type === "categoryName"
                    ? "border-red-500"
                    : "border-gray-300"
                } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base`}
                placeholder="Enter category name"
              />
              {formError?.type === "categoryName" && (
                <p className="text-red-500 text-xs mt-1">{formError.message}</p>
              )}
            </div>
          </div>

          <div>
            <p className="text-gray-700 text-base md:text-lg font-semibold">
              Upload Photo
            </p>
            <div className="mt-2 md:mt-4">
              <label htmlFor="file-upload" className="w-full cursor-pointer">
                <div className="flex flex-col items-center justify-center gap-2 md:gap-4 p-4 md:p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-100 hover:bg-gray-200 transition duration-300">
                  <GrDocumentUpload className="text-blue-600 text-2xl md:text-3xl" />
                  {preview && (
                    <div className="mt-2 md:mt-4">
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-24 h-24 md:w-32 md:h-32 object-cover border rounded-md mx-auto"
                      />
                    </div>
                  )}
                  <p className="text-xs md:text-sm text-center text-gray-600">
                    Drag & Drop or{" "}
                    <span className="text-blue-500">Choose File</span> to upload
                  </p>
                  <p className="text-[0.7rem] md:text-xs text-center text-gray-500">
                    Supported formats: JPG, JPEG, PNG, GIF, WEBP (Max 3MB)
                  </p>
                </div>
              </label>
              <input
                type="file"
                id="file-upload"
                name="file"
                onChange={handleImageChange}
                className="hidden"
                accept="image/*"
              />
            </div>
            {formError?.type === "fileSize" && (
              <p className="text-red-500 text-xs mt-2">{formError.message}</p>
            )}
          </div>

          <div className="flex flex-col md:flex-row justify-end gap-2 md:gap-4">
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
              className="w-full md:w-auto px-4 py-2 md:px-6 md:py-2 bg-gray-200 rounded-md text-gray-700 font-semibold transition duration-200 hover:bg-gray-300 text-sm md:text-base"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full md:w-auto px-4 py-2 md:px-6 md:py-2 bg-blue-500 rounded-md text-white font-semibold transition duration-200 hover:bg-blue-600 disabled:bg-blue-300 text-sm md:text-base"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update"}
            </button>
          </div>

          {updateError && (
            <p className="text-red-500 text-sm md:text-base text-center mt-2 md:mt-4">
              {updateError.message}
            </p>
          )}
        </form>
      </main>
    </div>
  );
};

export default UpdateCategory;
