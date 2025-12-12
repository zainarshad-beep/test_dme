import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Update subcategory function
const UpdateSubCat = async ({ formData }) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  detail?.is_admin && formData.append("added_by_user", detail.id);
  detail?.is_superadmin && formData.append("added_by_user", detail.id);
  detail?.is_dfc && formData.append("added_by_dfc", detail.id);
  detail?.is_dme && formData.append("added_by_dme", detail.id);

  const url = `${BASE_URL}sub-categories-admin/`;
  const response = await axios.put(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

// Custom hook for updating subcategory
const useUpdateSubCat = (onSuccessCallback) => {
  const queryClient = useQueryClient(); // Initialize the query client

  const { mutate, isLoading, isError, error } = useMutation({
    mutationFn: (data) => UpdateSubCat(data), // Pass { id, formData }
    onSuccess: (res) => {
      queryClient.invalidateQueries("sub categories"); // Invalidate the subcategories query after successful update
      if (onSuccessCallback) onSuccessCallback(res); // Optional callback
    },
    onError: (err) => {
      console.log("Error updating sub category:", err);
    },
  });

  return {
    updateSubCat: mutate, // Clear naming
    loading: isLoading,
    error: isError ? error?.message || "Error updating subcategory" : null,
  };
};

export default useUpdateSubCat;
