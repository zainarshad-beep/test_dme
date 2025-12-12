import { CiSearch } from "react-icons/ci";
import {
  IoAddCircleOutline,
  IoClose,
  IoDownloadOutline,
  IoEyeOutline, // 1. IMPORT EYE ICON
} from "react-icons/io5";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { FiFilter } from "react-icons/fi";
import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDeleteProduct } from "../Services/Products/useDeleteProduct";
import { useGETALLCATEGORY } from "../Services/useGETALLCATEGORY";
import DeleteConfirmationModal from "../Reusable/DeleteConfirmationModal";
import toast from "react-hot-toast";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import useToggleProductStatus from "../Services/Products/useToggleProductStatus";
import useGetAllProductsDMEUser from "../Services/Products/useGetAllProductsDMEUser";
import DynamicPagination from "../Components/DynamicPagination";
import PageCounter from "../Components/PageCounter";
import axios from "axios";
import * as XLSX from "xlsx";

// 2. NEW MODAL COMPONENT TO SHOW PRODUCT DETAILS
const ProductDetailModal = ({ isOpen, onClose, product }) => {
  if (!isOpen || !product) return null;

  const {
    name,
    product_image,
    price,
    description,
    quantity,
    manufacturer,
    categoryName,
    subcategoryName,
    is_active,
  } = product;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
      <div className="bg-white w-full max-w-lg rounded-lg shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-xl font-bold text-gray-800">Product Details: {name}</h2>
          <button onClick={onClose} aria-label="Close">
            <IoClose className="text-3xl text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 text-gray-700">
          <div className="flex justify-center mb-4">
            <img
              src={product_image || "placeholder-image-url"}
              alt={name}
              className="w-32 h-32 object-cover rounded-lg shadow-md"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm sm:text-base">
            <p>
              <strong className="font-semibold">Name:</strong> {name}
            </p>
            <p>
              <strong className="font-semibold">Price:</strong> ${price}
            </p>
            <p>
              <strong className="font-semibold">Category:</strong> {categoryName || 'N/A'}
            </p>
            <p>
              <strong className="font-semibold">Subcategory:</strong> {subcategoryName || 'N/A'}
            </p>
            <p>
              <strong className="font-semibold">Manufacturer:</strong> {manufacturer || 'N/A'}
            </p>
            <p>
              <strong className="font-semibold">Quantity:</strong> {quantity || 'N/A'}
            </p>
            <p>
              <strong className="font-semibold">Status:</strong>{" "}
              <span
                className={`font-medium ${is_active ? "text-green-600" : "text-red-600"
                  }`}
              >
                {is_active ? "Active" : "Inactive"}
              </span>
            </p>
          </div>

          <div className="pt-4 border-t mt-4">
            <strong className="font-semibold block mb-1">Description:</strong>
            <p className="text-sm italic">{description || 'No description provided.'}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
// --- End ProductDetailModal Component ---


const BulkUploadModal = ({ isOpen, onClose, onUpload, isLoading, errors }) => {
  const [file, setFile] = useState(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = () => {
    if (!file) {
      toast.error("Please select a file first.");
      return;
    }
    onUpload(file);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Bulk Upload Products
          </h2>
          <button onClick={onClose} aria-label="Close Bulk Upload">
            <IoClose className="text-2xl text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        {/* File Input */}
        <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center mb-4">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            className="hidden"
            id="bulk-upload-input"
          />
          <label
            htmlFor="bulk-upload-input"
            className="cursor-pointer text-blue-600 hover:underline block"
          >
            {file ? file.name : "Click to select Excel file"}
          </label>
          <p className="text-xs text-gray-500 mt-2">
            Supported formats: .xlsx, .xls
          </p>
        </div>

        {/* Errors Display */}
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <h3 className="text-red-800 font-medium mb-2">Upload Errors:</h3>
            <ul className="text-red-600 text-sm list-disc pl-5">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!file || isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
};

const ITEMS_PER_PAGE = 10;

const Products = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const [userTypeFilter, setUserTypeFilter] = useState("all");
  const [showUserFilterDropdown, setShowUserFilterDropdown] = useState(false);

  const { data: categories = [], isLoading, refetch } = useGETALLCATEGORY();
  const { dmeUsersproduct, refetchDmeUsersProducts } =
    useGetAllProductsDMEUser();
  const { mutate: deleteProduct } = useDeleteProduct();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [productToDelete, setProductToDelete] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState([]);
  const { toggleProductStatus } = useToggleProductStatus();
  const safeDmeUsersproduct = Array.isArray(dmeUsersproduct)
    ? dmeUsersproduct
    : [];
  const [safeProducts, setSafeProducts] = useState([]);

  // 3. NEW STATE FOR PRODUCT DETAILS MODAL
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [productDetails, setProductDetails] = useState(null);

  const flattenedProducts =
    categories?.flatMap((category) =>
      category.subcategories?.flatMap((subcategory) =>
        subcategory?.products?.map((product) => ({
          ...product,
          categoryName: category?.name,
          subcategoryName: subcategory?.name,
          isNew: product?.isNew || false,
        }))
      )
    ) || [];

  useEffect(() => {
    refetchDmeUsersProducts(); // Now works because it's exposed from the hook
  }, [activeTab, refetchDmeUsersProducts]); // Add refetch to dependencies

  useEffect(() => {
    const safe = Array.isArray(dmeUsersproduct) ? dmeUsersproduct : [];
    setSafeProducts(safe);
  }, [dmeUsersproduct]);

  const CREATOR_ROLES = [
    { value: "all", label: "All" },
    { value: "admin", label: "Admin" },
    { value: "agency_marketer", label: "Agency Marketer" },
  ];

  const getAddedByRoleKey = (item) => {
    if (item.added_by_superadmin) return "superadmin";
    if (item.added_by_user) return "admin";
    if (item.added_by_dfc) return "agency_marketer";
    return "unknown";
  };

  const tabFilteredProducts =
    activeTab === "all" ? flattenedProducts : safeDmeUsersproduct;

  // const filteredProducts = tabFilteredProducts?.filter((product) =>
  //   product?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  // );
  //
  const getAddedBy = (category) => {
    if (category.added_by_superadmin) {
      return { label: "Super Admin" };
    }
    if (category.added_by_user) {
      return { label: "Admin" };
    }
    if (category.added_by_dfc) {
      return { label: "Agency Marketer" };
    }

    return { label: "Unknown", id: "-" };
  };

  // --- FIXED FILTER LOGIC ---
  const filteredProducts = tabFilteredProducts
    ?.filter((product) =>
      product?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
    )
    ?.filter((product) => {
      if (!detail?.is_superadmin) return true; // only superadmin can filter

      if (userTypeFilter === "all") return true;

      const roleKey = getAddedByRoleKey(product);

      return roleKey === userTypeFilter;
    });

  const totalPages = Math.ceil(filteredProducts?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleDeleteClick = (productId) => {
    setProductToDelete(productId);
  };

  const handleConfirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete, {
        onSuccess: () => {
          toast.success("Product deleted successfully");
          setProductToDelete(null);
          if (paginatedProducts?.length === 1 && currentPage > 1) {
            setCurrentPage(currentPage - 1);
          }
        },
        onError: () => {
          toast.error("Failed to delete product");
        },
      });
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleToggle = async (id, currentStatus) => {
    try {
      toggleProductStatus({
        id,
        isActive: !currentStatus,
      });
    } catch (err) {
      toast.error("Failed to update product status");
    }
  };

  // 4. FUNCTION TO OPEN DETAIL MODAL
  const handleViewDetails = (product) => {
    setProductDetails(product);
    setIsDetailModalOpen(true);
  };

  // Function to handle bulk upload
  const handleBulkUpload = async (file) => {
    setIsBulkUploading(true);
    setUploadErrors([]);

    try {
      const baseUrl = import.meta.env.VITE_BASE_URL;
      const token = localStorage.getItem("token");

      // Create form data
      const formData = new FormData();
      formData.append("file", file);
      formData.append("added_by_user", detail.id);

      const response = await axios.post(
        `${baseUrl}product/bulk-upload/`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.status) {
        // Success handling
        toast.success("Products uploaded successfully");
        // Refetch data to update the table
        refetch();
        refetchDmeUsersProducts();
        // Close the modal
        setIsBulkUploadModalOpen(false);
        setUploadErrors([]);
      } else {
        // Error handling
        if (response.data.errors && response.data.errors.length > 0) {
          setUploadErrors(response.data.errors);
          toast.error(
            "Some products could not be uploaded. Please check the errors."
          );
        } else {
          toast.error(response.data.message || "Bulk upload failed");
        }
      }
    } catch (error) {
      // console.error('Error during bulk upload:', error);
      if (error.response?.data?.errors) {
        setUploadErrors(error.response.data.errors);
        toast.error("Validation errors occurred during upload");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        // toast.error('Error during bulk upload');
      }
    } finally {
      setIsBulkUploading(false);
    }
  };

  // Download template for Excel
  const handleDownloadTemplate = () => {
    // This is the original logic that seems to just trigger a toast
    toast.success(
      "Downloaded template file. Please use this format for bulk upload."
    );
  };

  // Function to download products as CSV
  const downloadProductsCSV = () => {
    if (!filteredProducts.length) {
      toast.error("No products to download");
      return;
    }

    // Create CSV content
    const headers = [
      "Name",
      "Category",
      "Subcategory",
      "Manufacturer",
      "Price",
      "Status",
    ];

    const csvContent = [
      headers.join(","),
      ...filteredProducts.map((product) =>
        [
          `"${product.name?.replace(/"/g, '""')}"`,
          `"${product.categoryName?.replace(/"/g, '""')}"`,
          `"${product.subcategoryName?.replace(/"/g, '""')}"`,
          `"${product.manufacturer?.replace(/"/g, '""')}"`,
          product.price,
          product.is_active ? "Active" : "Inactive",
        ].join(",")
      ),
    ].join("\n");

    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `products_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Products downloaded successfully");
  };

  const getProductAddedByRole = (product) => {
    if (product?.added_by_dfc) return "Agency Marketer";
    if (product?.added_by_dme) return "DME Agency";

    const user = product?.added_by_user_detail;
    if (user?.is_active) {
      if (user?.is_staff && !user?.is_superuser) return "Admin";
      if (user?.is_staff && user?.is_superuser) return "Super Admin";
      if (!user?.is_staff && !user?.is_superuser) return "Doctor";
    }

    return "N/A";
  };







  return (
    <div className="">
      {/* <Navbar /> */}
      <div className=" bg-gray-100 rounded-lg">
        {/* Heading */}
        <div className="flex justify-between px-2 py-2 items-center gap-2">
          <h1 className="font-semibold text-2xl text-gray-800 ">Products</h1>
          <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full sm:max-w-xs">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
              placeholder="Search by Name"
              value={searchTerm}
              onChange={(e) => {
                const value = e.target.value;
                if (searchTerm === "" && value.startsWith(" ")) return;
                setSearchTerm(value);
                setCurrentPage(1);
              }}
            />
          </div>

        </div>


        <div className="flex justify-between px-2 mt-4 gap-2 flex-wrap">
          <div className="flex gap-3 flex-wrap">
            <a
              href="https://docs.google.com/spreadsheets/d/1CHDc15Pham27fWJTwlRfVAkdhgMI4f9jkrFSyJsualU/export?format=xlsx"
              download
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDownloadTemplate} // Using the click handler
              className="flex items-center justify-center gap-2 px-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-sm sm:text-base"
            >
              <IoDownloadOutline />
              Download Template
            </a>

            <NavLink
              to={
                detail?.is_admin
                  ? "/admin/add-product"
                  : detail?.is_dfc
                    ? "/agency/add-product"
                    : detail?.is_superadmin
                      ? "/superadmin/add-product"
                      : "/dme/addproduct"
              }
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-sm sm:text-base"
            >
              <IoAddCircleOutline />
              <span>Add New Product</span>
            </NavLink>

          </div>

          <div className="flex gap-3 flex-wrap">
            <div className="flex flex-wrap gap-2">
              {/* Add New Product */}

              {/* Bulk Upload */}
              <button
                onClick={() => setIsBulkUploadModalOpen(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-sm sm:text-base"
              >
                <IoAddCircleOutline />
                <span>Bulk Upload</span>
              </button>

              {/* Download CSV */}
              <button
                onClick={downloadProductsCSV}
                disabled={!filteredProducts.length}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap text-sm sm:text-base disabled:opacity-50"
              >
                <IoDownloadOutline />
                <span>Download CSV</span>
              </button>

              {detail?.is_superadmin && (
                <div className="relative inline-block">
                  <button
                    onClick={() => setShowUserFilterDropdown(!showUserFilterDropdown)}
                    className="px-4 py-3 bg-slate-200 rounded-lg hover:bg-slate-300 flex items-center gap-2"
                  >
                    <FiFilter className="text-lg" />
                    <span className="rounded-lg">
                      {userTypeFilter === "all" ? "Filter" : CREATOR_ROLES.find(r => r.value === userTypeFilter)?.label}
                    </span>

                  </button>

                  {showUserFilterDropdown && (
                    <div className="absolute mt-2 w-max md:right-1 bg-white border rounded-xl shadow-lg z-50">
                      {CREATOR_ROLES.map((role) => (
                        <button
                          key={role.value}
                          onClick={() => {
                            setUserTypeFilter(role.value);
                            setCurrentPage(1);
                            setShowUserFilterDropdown(false);
                          }}
                          className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${role.value === userTypeFilter ? "font-semibold bg-gray-100" : ""
                            }`}
                        >
                          {role.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
        {/* Actions Row */}
        {/* <div className="flex flex-col mt-4 sm:flex-row sm:items-center sm:justify-between gap-4"> */}
        {/* Search */}


        {/* Buttons */}

        {/* </div> */}
      </div>

      <div className="overflow-x-auto shadow-md sm:rounded-lg mt-2 sm:mt-4 border-t border-gray-200 ">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              <th className="px-3 sm:px-6 py-2 sm:py-3">Product Name</th>
              {/* <th className="px-3 sm:px-6 py-2 sm:py-3 hidden md:table-cell">
                Category Name
              </th> */}
              <th className="px-3 sm:px-6 py-2 sm:py-3">Manufacturer</th>

              <th className="px-3 sm:px-6 py-2 sm:py-3">Price</th>

              {detail?.is_superadmin && (
                <th className="px-4 py-3 text-left">User Type</th>
              )}
              <th className="px-5 py-3 text-left hidden sm:table-cell">
                Status
              </th>
              <th className="px-3 sm:px-6 py-2 sm:py-3">Action</th>

            </tr>
          </thead>
          <tbody>
            {isLoading && !filteredProducts.length ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : paginatedProducts?.length ? (
              paginatedProducts?.reverse()?.map((product) => (
                <tr
                  key={product.id}
                  className="bg-white border-b   hover:bg-gray-50 "
                >
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap flex items-center gap-2">
                    <img
                      src={product.product_image}
                      alt={product.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="break-words whitespace-normal">
                      {product.name}
                    </span>{" "}
                  </td>
                  {/* <td className="px-3 sm:px-6 py-2 sm:py-4 hidden md:table-cell">
                    {product?.categoryName}
                  </td> */}
                  <td className="px-3 sm:px-6 py-2 sm:py-4">
                    {product?.manufacturer}
                  </td>
                  <td className="px-3 sm:px-6 py-2 sm:py-4">
                    $ {product?.price}
                  </td>
                  {detail?.is_superadmin && (
                    <td className="px-4 py-3">
                      {(() => {
                        const info = getAddedBy(product);
                        return `${info.label}`;
                      })()}
                    </td>
                  )}
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={!!product.is_active}
                        onChange={() =>
                          handleToggle(product.id, product.is_active)
                        }
                      />
                      <div
                        className={`w-11 h-7 relative rounded-full transition-colors duration-300 ${product.is_active ? "bg-green-500" : "bg-gray-300"
                          }`}
                      >
                        <div
                          className={`w-6 h-6 absolute top-[2px] bg-white rounded-full shadow transform transition-transform duration-300 ${product.is_active
                            ? "translate-x-[18px]"
                            : "translate-x-1"
                            }`}
                        />
                      </div>
                    </label>
                  </td>

                  {/* Action Column */}
                  <td className="px-3 sm:px-6 py-2 sm:py-4">
                    <div className="flex gap-2 sm:gap-4">
                      {/* 5. THE EYE BUTTON */}
                      <button
                        onClick={() => handleViewDetails(product)}

                        className="text-gray-600 hover:text-blue-600"
                        aria-label="View Details"
                      >
                        <IoEyeOutline className="text-base sm:text-lg" />
                      </button>

                      <NavLink
                        to={
                          detail?.is_admin
                            ? `/admin/update-product/${product.id}`
                            : detail?.is_dfc
                              ? `/agency/update-product/${product.id}`
                              : detail?.is_superadmin
                                ? `/superadmin/update-product/${product.id}`
                                : `/dme/updateproduct/${product.id}`
                        }
                        className="text-blue-600  hover:underline"
                        aria-label="Edit"
                      >
                        <RiEdit2Fill className="text-base sm:text-lg" />
                      </NavLink>
                      <button
                        onClick={() => handleDeleteClick(product.id)}
                        className="text-red-600  hover:underline"
                        aria-label="Delete"
                      >
                        <RiDeleteBin6Line className="text-base sm:text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="bg-white">
                <td colSpan={detail?.is_superadmin ? "8" : "7"} className="text-center py-4 sm:py-8 text-gray-500 text-xs sm:text-sm md:text-base">
                  No product found {searchTerm && `for "${searchTerm}"`}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {paginatedProducts?.length > 0 && (
          <nav className="flex flex-col sm:flex-row items-center justify-between px-1 mb-2 mt-4">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredProducts.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />

            <DynamicPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </nav>
        )}
      </div>

      <DeleteConfirmationModal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
      />

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkUploadModalOpen}
        onClose={() => {
          setIsBulkUploadModalOpen(false);
          setUploadErrors([]);
        }}
        onUpload={handleBulkUpload}
        isLoading={isBulkUploading}
        errors={uploadErrors}
      />

      {/* 6. RENDER THE PRODUCT DETAILS MODAL */}
      <ProductDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        product={productDetails}
      />
    </div>
  );
};

export default Products;